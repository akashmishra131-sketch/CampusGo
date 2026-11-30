import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { createInitialOrders, INITIAL_CATALOG } from '../data/seedData';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  CampusOrder,
  CatalogItem,
  OrderStatus,
  OrderTimestamps,
  StudentFeedback,
  ThemeMode,
  UserPrivateProfile,
} from '../types/campusgo';

export const ADMIN_EMAIL = 'malhotrayash131@gmail.com';

export function isUserAdmin(user: User | null): boolean {
  return Boolean(
    user?.emailVerified &&
      user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  return cleaned || `id-${Date.now()}`;
}

function cleanTimestamps(ts: OrderTimestamps): Record<string, number> {
  const out: Record<string, number> = { orderedAt: ts.orderedAt };
  if (typeof ts.pickedUpAt === 'number') out.pickedUpAt = ts.pickedUpAt;
  if (typeof ts.outToHostelAt === 'number') out.outToHostelAt = ts.outToHostelAt;
  if (typeof ts.deliveredAt === 'number') out.deliveredAt = ts.deliveredAt;
  return out;
}

function serializeOrderForCreate(order: CampusOrder) {
  const payload: Record<string, unknown> = {
    id: sanitizeId(order.id).slice(0, 32),
    ownerUid: sanitizeId(order.ownerUid),
    studentName: order.studentName.trim().slice(0, 100) || 'Student',
    studentPhone: order.studentPhone.trim().slice(0, 20) || '9800000000',
    locationId: order.locationId.trim().slice(0, 64),
    locationName: order.locationName.trim().slice(0, 120),
    spotDetail: order.spotDetail.trim().slice(0, 160),
    paymentMethod: order.paymentMethod,
    items: order.items.slice(0, 25).map((item) => ({
      itemId: item.itemId,
      name: item.name.slice(0, 120),
      unit: item.unit.slice(0, 60),
      price: item.price,
      quantity: item.quantity,
      category: item.category,
    })),
    subtotal: order.subtotal,
    deliveryFee: order.deliveryFee,
    total: order.total,
    status: order.status,
    timestamps: cleanTimestamps(order.timestamps),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (order.runnerName) {
    payload.runnerName = order.runnerName.slice(0, 80);
  }
  if (order.feedback) {
    payload.feedback = {
      confirmedAt: order.feedback.confirmedAt,
      rating: Math.min(5, Math.max(1, Math.round(order.feedback.rating))),
      note: order.feedback.note.slice(0, 400),
    };
  }

  return payload;
}

export async function ensureUserProfile(
  user: User,
  fallbackTheme: ThemeMode
): Promise<UserPrivateProfile> {
  const path = `users/${user.uid}/private/profile`;
  const ref = doc(db, 'users', user.uid, 'private', 'profile');

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (snap.exists()) {
    const data = snap.data();
    return {
      uid: data.uid,
      email: data.email,
      displayName: data.displayName,
      phone: data.phone,
      preferredLocationId: data.preferredLocationId,
      preferredSpot: data.preferredSpot,
      theme: data.theme === 'dark' ? 'dark' : 'light',
    };
  }

  const newProfile: UserPrivateProfile = {
    uid: user.uid,
    email: (user.email || 'student@dgu.edu.in').slice(0, 160),
    displayName: (user.displayName || 'DGU Student').slice(0, 100),
    theme: fallbackTheme,
  };

  try {
    await setDoc(ref, {
      ...newProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserThemeInProfile(
  uid: string,
  theme: ThemeMode
): Promise<void> {
  const path = `users/${uid}/private/profile`;
  const ref = doc(db, 'users', uid, 'private', 'profile');
  try {
    await updateDoc(ref, {
      theme,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeToCatalog(
  onData: (items: CatalogItem[]) => void
): () => void {
  const path = 'catalogItems';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      const items: CatalogItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: data.id ?? d.id,
          name: data.name,
          category: data.category,
          price: data.price,
          unit: data.unit,
          vendor: data.vendor,
          inStock: Boolean(data.inStock),
          isCustom: Boolean(data.isCustom),
          createdByUid: data.createdByUid,
        };
      });
      items.sort((a, b) => {
        if (Boolean(a.isCustom) !== Boolean(b.isCustom)) {
          return a.isCustom ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function seedInitialCatalogIfEmpty(uid: string): Promise<void> {
  const path = 'catalogItems';
  let snap;
  try {
    snap = await getDocs(collection(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }

  if (!snap.empty) return;

  try {
    const batch = writeBatch(db);
    for (const item of INITIAL_CATALOG) {
      const id = sanitizeId(item.id).slice(0, 64);
      const ref = doc(db, path, id);
      batch.set(ref, {
        id,
        name: item.name.slice(0, 120),
        category: item.category,
        price: item.price,
        unit: item.unit.slice(0, 60),
        vendor: item.vendor.slice(0, 80),
        inStock: item.inStock,
        isCustom: false,
        createdByUid: sanitizeId(uid),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createCatalogItemInFirestore(
  item: Omit<CatalogItem, 'id' | 'inStock' | 'isCustom'>,
  uid: string
): Promise<CatalogItem> {
  const id = sanitizeId(`custom-${Date.now()}`).slice(0, 64);
  const path = `catalogItems/${id}`;
  const cleanItem: CatalogItem = {
    id,
    name: item.name.trim().slice(0, 120),
    category: item.category,
    price: Math.max(1, Math.min(50000, Math.round(item.price))),
    unit: item.unit.trim().slice(0, 60) || '1 Unit',
    vendor: item.vendor.trim().slice(0, 80) || 'Campus Partner Store',
    inStock: true,
    isCustom: true,
    createdByUid: sanitizeId(uid),
  };

  try {
    await setDoc(doc(db, 'catalogItems', id), {
      ...cleanItem,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return cleanItem;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleCatalogStockInFirestore(
  itemId: string,
  nextInStock: boolean
): Promise<void> {
  const path = `catalogItems/${itemId}`;
  try {
    await updateDoc(doc(db, 'catalogItems', itemId), {
      inStock: nextInStock,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeToOrders(
  user: User,
  adminMode: boolean,
  onData: (orders: CampusOrder[]) => void
): () => void {
  const path = 'orders';
  const q = adminMode
    ? query(collection(db, path))
    : query(collection(db, path), where('ownerUid', '==', user.uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: CampusOrder[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: data.id ?? d.id,
          ownerUid: data.ownerUid,
          studentName: data.studentName,
          studentPhone: data.studentPhone,
          locationId: data.locationId,
          locationName: data.locationName,
          spotDetail: data.spotDetail,
          paymentMethod: data.paymentMethod,
          items: Array.isArray(data.items) ? data.items : [],
          subtotal: data.subtotal,
          deliveryFee: data.deliveryFee,
          total: data.total,
          status: data.status,
          runnerName: data.runnerName,
          timestamps: data.timestamps,
          feedback: data.feedback,
        };
      });
      list.sort((a, b) => b.timestamps.orderedAt - a.timestamps.orderedAt);
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function seedInitialOrdersForUser(uid: string): Promise<void> {
  const path = 'orders';
  try {
    const seedOrders = createInitialOrders(Date.now(), uid);
    const batch = writeBatch(db);
    for (const order of seedOrders) {
      const ref = doc(db, path, order.id);
      batch.set(ref, serializeOrderForCreate(order));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createOrderInFirestore(order: CampusOrder): Promise<void> {
  const path = `orders/${order.id}`;
  try {
    await setDoc(doc(db, 'orders', order.id), serializeOrderForCreate(order));
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function advanceOrderStatusInFirestore(
  orderId: string,
  nextStatus: OrderStatus,
  runnerName: string,
  nextTimestamps: OrderTimestamps
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: nextStatus,
      runnerName: runnerName.slice(0, 80),
      timestamps: cleanTimestamps(nextTimestamps),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function confirmDeliveryInFirestore(
  orderId: string,
  nextTimestamps: OrderTimestamps,
  feedback: StudentFeedback
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'Delivered',
      timestamps: cleanTimestamps(nextTimestamps),
      feedback: {
        confirmedAt: feedback.confirmedAt,
        rating: Math.min(5, Math.max(1, Math.round(feedback.rating))),
        note: feedback.note.slice(0, 400),
      },
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function resetDemoOrdersInFirestore(
  uid: string,
  existingOrders: CampusOrder[]
): Promise<void> {
  const path = 'orders';
  try {
    const batch = writeBatch(db);
    // Delete orders owned by current user
    for (const o of existingOrders) {
      if (o.ownerUid === uid) {
        batch.delete(doc(db, path, o.id));
      }
    }
    const fresh = createInitialOrders(Date.now(), uid);
    for (const order of fresh) {
      batch.set(doc(db, path, order.id), serializeOrderForCreate(order));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

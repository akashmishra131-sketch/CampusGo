import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { AddItemModal } from './components/AddItemModal';
import { AuthGate } from './components/AuthGate';
import { DeliveryMetricsView } from './components/DeliveryMetricsView';
import { DispatchBoardView } from './components/DispatchBoardView';
import { Header } from './components/Header';
import { StudentOrderView } from './components/StudentOrderView';
import { auth, googleProvider } from './firebase';
import {
  advanceOrderStatusInFirestore,
  confirmDeliveryInFirestore,
  createCatalogItemInFirestore,
  createOrderInFirestore,
  ensureUserProfile,
  isUserAdmin,
  resetDemoOrdersInFirestore,
  seedInitialCatalogIfEmpty,
  seedInitialOrdersForUser,
  subscribeToCatalog,
  subscribeToOrders,
  toggleCatalogStockInFirestore,
  updateUserThemeInProfile,
} from './services/firestoreService';
import {
  CampusOrder,
  CatalogItem,
  OrderLineItem,
  PaymentMethod,
  ThemeMode,
  ViewMode,
} from './types/campusgo';
import { FLAT_DELIVERY_FEE, getNextStatus } from './utils/time';

const THEME_STORAGE_KEY = 'campusgo_theme_v1';
const RUNNERS = ['Rohan Bisht', 'Vikram Joshi', 'Aman Thapa'];

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<ViewMode>('order');
  const [orders, setOrders] = useState<CampusOrder[]>([]);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  const seededForUidRef = useRef<string | null>(null);

  // If an async Firestore operation throws, surface it to ErrorBoundary
  if (asyncError) {
    throw asyncError;
  }

  // Sync `.dark` class on <html> and localStorage
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Live 1s clock tick for active dispatch SLA counters
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setOrders([]);
        setCatalog([]);
        setDataLoading(false);
        seededForUidRef.current = null;
      }
    });
    return () => unsubscribe();
  }, []);

  // Initialize profile & subscribe to Firestore when signed in
  useEffect(() => {
    if (!authReady || !user) return;

    let unsubCatalog: (() => void) | undefined;
    let unsubOrders: (() => void) | undefined;
    let cancelled = false;

    const adminMode = isUserAdmin(user);

    const bootstrap = async () => {
      setDataLoading(true);
      try {
        const profile = await ensureUserProfile(user, theme);
        if (!cancelled && profile.theme) {
          setTheme(profile.theme);
        }

        await seedInitialCatalogIfEmpty(user.uid);

        if (cancelled) return;

        unsubCatalog = subscribeToCatalog((items) => {
          setCatalog(items);
        });

        unsubOrders = subscribeToOrders(user, adminMode, async (fetchedOrders) => {
          // On first sign-in for a user with zero orders, seed realistic pilot data once
          if (
            fetchedOrders.length === 0 &&
            seededForUidRef.current !== user.uid
          ) {
            seededForUidRef.current = user.uid;
            try {
              await seedInitialOrdersForUser(user.uid);
            } catch (err) {
              setAsyncError(err instanceof Error ? err : new Error(String(err)));
            }
            return;
          }
          seededForUidRef.current = user.uid;
          setOrders(fetchedOrders);
          setDataLoading(false);
        });
      } catch (err) {
        if (!cancelled) {
          setAsyncError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    };

    void bootstrap();

    return () => {
      cancelled = true;
      if (unsubCatalog) unsubCatalog();
      if (unsubOrders) unsubOrders();
    };
  }, [authReady, user]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleToggleTheme = () => {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    if (user) {
      updateUserThemeInProfile(user.uid, nextTheme).catch((err) => {
        console.error('Failed to sync theme preference:', err);
      });
    }
  };

  const handleSignInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or blocked.';
      setAuthError(msg);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setCart({});
    setActiveView('order');
  };

  const handleUpdateCart = (itemId: string, delta: number) => {
    setCart((prev) => {
      const nextQty = Math.max(0, (prev[itemId] ?? 0) + delta);
      if (nextQty === 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: nextQty };
    });
  };

  const handleClearCart = () => setCart({});

  const handlePlaceOrder = async (payload: {
    studentName: string;
    studentPhone: string;
    locationId: string;
    locationName: string;
    spotDetail: string;
    paymentMethod: PaymentMethod;
    items: OrderLineItem[];
  }): Promise<CampusOrder> => {
    if (!user) throw new Error('Must be signed in to place an order.');

    const timestamp = Date.now();
    const uidTag =
      user.uid.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase() || 'USR';
    const orderNum = timestamp.toString().slice(-4);
    const rand = Math.random().toString(36).slice(2, 4).toUpperCase();
    const id = `CG-${uidTag}-${orderNum}${rand}`.slice(0, 32);

    const subtotal = payload.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const total = subtotal + FLAT_DELIVERY_FEE;

    const newOrder: CampusOrder = {
      id,
      ownerUid: user.uid,
      studentName: payload.studentName,
      studentPhone: payload.studentPhone,
      locationId: payload.locationId,
      locationName: payload.locationName,
      spotDetail: payload.spotDetail,
      paymentMethod: payload.paymentMethod,
      items: payload.items,
      subtotal,
      deliveryFee: FLAT_DELIVERY_FEE,
      total,
      status: 'Pending Pickup',
      runnerName: 'Awaiting Runner',
      timestamps: {
        orderedAt: timestamp,
      },
    };

    await createOrderInFirestore(newOrder);
    setNow(timestamp);
    showToast(`Order ${newOrder.id} saved to Dispatch Board.`);
    return newOrder;
  };

  const handleAdvanceOrderStatus = async (orderId: string) => {
    const targetIdx = orders.findIndex((o) => o.id === orderId);
    if (targetIdx === -1) return;
    const order = orders[targetIdx];
    const nextStatus = getNextStatus(order.status);
    if (!nextStatus) return;

    const timestamp = Date.now();
    const nextTimestamps = { ...order.timestamps };
    if (nextStatus === 'Picked Up') {
      nextTimestamps.pickedUpAt = timestamp;
    } else if (nextStatus === 'Out to Hostel') {
      nextTimestamps.pickedUpAt ??= timestamp;
      nextTimestamps.outToHostelAt = timestamp;
    } else if (nextStatus === 'Delivered') {
      nextTimestamps.pickedUpAt ??= timestamp;
      nextTimestamps.outToHostelAt ??= timestamp;
      nextTimestamps.deliveredAt = timestamp;
    }

    const assignedRunner =
      !order.runnerName || order.runnerName === 'Awaiting Runner'
        ? RUNNERS[targetIdx % RUNNERS.length]
        : order.runnerName;

    try {
      await advanceOrderStatusInFirestore(
        orderId,
        nextStatus,
        assignedRunner,
        nextTimestamps
      );
      setNow(timestamp);
      showToast(`Updated ${orderId} to ${nextStatus}.`);
    } catch (err) {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleSubmitDeliveryConfirmation = async (
    orderId: string,
    rating: number,
    note: string
  ) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    const timestamp = Date.now();
    const nextTimestamps = { ...order.timestamps };
    if (order.status !== 'Delivered') {
      nextTimestamps.pickedUpAt ??= timestamp;
      nextTimestamps.outToHostelAt ??= timestamp;
      nextTimestamps.deliveredAt = timestamp;
    }

    await confirmDeliveryInFirestore(orderId, nextTimestamps, {
      confirmedAt: timestamp,
      rating,
      note,
    });
    setNow(timestamp);
    showToast(`Delivery confirmed & rated ${rating}★ for ${orderId}.`);
  };

  const handleAddItem = async (
    newItem: Omit<CatalogItem, 'id' | 'inStock' | 'isCustom'>
  ) => {
    if (!user) return;
    try {
      const created = await createCatalogItemInFirestore(newItem, user.uid);
      showToast(`Added "${created.name}" to catalog.`);
    } catch (err) {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleToggleStock = async (itemId: string) => {
    const item = catalog.find((c) => c.id === itemId);
    if (!item) return;
    try {
      await toggleCatalogStockInFirestore(itemId, !item.inStock);
    } catch (err) {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleResetDemoData = async () => {
    if (!user) return;
    try {
      await resetDemoOrdersInFirestore(user.uid, orders);
      setCart({});
      setNow(Date.now());
      showToast('Reset pilot orders in Firestore to fresh sample data.');
    } catch (err) {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const activeOrderCount = useMemo(
    () => orders.filter((o) => o.status !== 'Delivered').length,
    [orders]
  );

  const cartItemCount = useMemo(
    () => Object.values(cart).reduce((sum, qty) => sum + qty, 0),
    [cart]
  );

  const pendingConfirmCount = useMemo(
    () => orders.filter((o) => o.status === 'Delivered' && !o.feedback).length,
    [orders]
  );

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center">
        <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Connecting to CampusGo...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthGate
        onSignInWithGoogle={handleSignInWithGoogle}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        authError={authError}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <Header
        activeView={activeView}
        onChangeView={setActiveView}
        activeOrderCount={activeOrderCount}
        cartItemCount={cartItemCount}
        pendingConfirmCount={pendingConfirmCount}
        onOpenAddItem={() => setIsAddItemOpen(true)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        user={user}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12">
        {dataLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 py-6">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-44 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse p-5"
              />
            ))}
          </div>
        ) : (
          <>
            {activeView === 'order' && (
              <StudentOrderView
                catalog={catalog}
                orders={orders}
                cart={cart}
                defaultStudentName={user.displayName || ''}
                onUpdateCart={handleUpdateCart}
                onClearCart={handleClearCart}
                onPlaceOrder={handlePlaceOrder}
                onGoToDispatch={() => setActiveView('dispatch')}
                now={now}
              />
            )}

            {activeView === 'dispatch' && (
              <DispatchBoardView
                orders={orders}
                now={now}
                onAdvanceOrderStatus={handleAdvanceOrderStatus}
                onOpenAddItem={() => setIsAddItemOpen(true)}
                onResetDemoData={handleResetDemoData}
              />
            )}

            {activeView === 'metrics' && (
              <DeliveryMetricsView
                orders={orders}
                onSubmitDeliveryConfirmation={handleSubmitDeliveryConfirmation}
                now={now}
              />
            )}
          </>
        )}
      </main>

      <footer className="hidden md:block border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            CampusGo Pilot · DBS Global University (DGU) & Rajpur Road Hostels, Dehradun
          </span>
          <span>15-Minute Target SLA · Flat ₹10 Campus Runner Fee</span>
        </div>
      </footer>

      <AddItemModal
        isOpen={isAddItemOpen}
        onClose={() => setIsAddItemOpen(false)}
        catalog={catalog}
        currentUserUid={user.uid}
        isAdmin={isUserAdmin(user)}
        onAddItem={handleAddItem}
        onToggleStock={handleToggleStock}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 bg-slate-900 dark:bg-slate-800 text-white border border-slate-800 dark:border-slate-700 text-xs sm:text-sm font-medium px-4 py-3 rounded-xl shadow-lg max-w-xs"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export type ViewMode = 'order' | 'dispatch' | 'metrics';

export type ThemeMode = 'light' | 'dark';

export type Category =
  | 'Essentials'
  | 'Snacks & Drinks'
  | 'Stationery'
  | 'Medicines'
  | 'Documents/Parcels';

export type OrderStatus =
  | 'Pending Pickup'
  | 'Picked Up'
  | 'Out to Hostel'
  | 'Delivered';

export type PaymentMethod = 'UPI' | 'Cash';

export interface HostelLocation {
  id: string;
  name: string;
  zone: 'Rajpur Road' | 'DGU Campus';
  typicalMinutes: string;
  spotPlaceholder: string;
}

export interface CatalogItem {
  id: string;
  name: string;
  category: Category;
  price: number;
  unit: string;
  vendor: string;
  inStock: boolean;
  isCustom?: boolean;
  createdByUid?: string;
}

export interface OrderLineItem {
  itemId: string;
  name: string;
  unit: string;
  price: number;
  quantity: number;
  category: Category;
}

export interface OrderTimestamps {
  orderedAt: number;
  pickedUpAt?: number;
  outToHostelAt?: number;
  deliveredAt?: number;
}

export interface StudentFeedback {
  confirmedAt: number;
  rating: number;
  note: string;
}

export interface CampusOrder {
  id: string;
  ownerUid: string;
  studentName: string;
  studentPhone: string;
  locationId: string;
  locationName: string;
  spotDetail: string;
  paymentMethod: PaymentMethod;
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  runnerName?: string;
  timestamps: OrderTimestamps;
  feedback?: StudentFeedback;
}

export interface UserPrivateProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  preferredLocationId?: string;
  preferredSpot?: string;
  theme: ThemeMode;
}

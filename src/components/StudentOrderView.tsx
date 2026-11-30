import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCheck,
  Clock,
  Coffee,
  Copy,
  FileText,
  MapPin,
  Minus,
  Package,
  Pencil,
  Pill,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CATEGORIES, HOSTEL_LOCATIONS } from '../data/seedData';
import {
  CampusOrder,
  CatalogItem,
  Category,
  OrderLineItem,
  PaymentMethod,
} from '../types/campusgo';
import {
  buildWhatsAppReceiptText,
  FLAT_DELIVERY_FEE,
  formatClockTime,
  formatINR,
  formatTargetWindow,
} from '../utils/time';

interface StudentOrderViewProps {
  catalog: CatalogItem[];
  orders: CampusOrder[];
  cart: Record<string, number>;
  defaultStudentName: string;
  onUpdateCart: (itemId: string, delta: number) => void;
  onClearCart: () => void;
  onPlaceOrder: (payload: {
    studentName: string;
    studentPhone: string;
    locationId: string;
    locationName: string;
    spotDetail: string;
    paymentMethod: PaymentMethod;
    items: OrderLineItem[];
  }) => Promise<CampusOrder>;
  onGoToDispatch: () => void;
  now: number;
}

function getCategoryIcon(category: Category) {
  switch (category) {
    case 'Essentials':
      return Package;
    case 'Snacks & Drinks':
      return Coffee;
    case 'Stationery':
      return Pencil;
    case 'Medicines':
      return Pill;
    case 'Documents/Parcels':
      return FileText;
  }
}

export function StudentOrderView({
  catalog,
  orders,
  cart,
  defaultStudentName,
  onUpdateCart,
  onClearCart,
  onPlaceOrder,
  onGoToDispatch,
  now,
}: StudentOrderViewProps) {
  const [selectedLocationId, setSelectedLocationId] = useState(
    HOSTEL_LOCATIONS[0].id
  );
  const [spotDetail, setSpotDetail] = useState('Room 204, 2nd Floor');
  const [studentName, setStudentName] = useState(defaultStudentName || 'Aarav Sharma');
  const [studentPhone, setStudentPhone] = useState('9837011204');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [validationError, setValidationError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedReceipt, setConfirmedReceipt] = useState<CampusOrder | null>(
    null
  );
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  const selectedLocation = useMemo(
    () =>
      HOSTEL_LOCATIONS.find((l) => l.id === selectedLocationId) ??
      HOSTEL_LOCATIONS[0],
    [selectedLocationId]
  );

  const priorOrderCount = useMemo(() => {
    const normalized = studentPhone.replace(/\D/g, '').slice(-10);
    if (normalized.length < 10) return 0;
    return orders.filter(
      (o) => o.studentPhone.replace(/\D/g, '').slice(-10) === normalized
    ).length;
  }, [orders, studentPhone]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.filter((item) => {
      const matchesCat =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.vendor.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [catalog, selectedCategory, searchQuery]);

  const cartItems: OrderLineItem[] = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([itemId, quantity]) => {
        const item = catalog.find((c) => c.id === itemId);
        if (!item) return null;
        return {
          itemId: item.id,
          name: item.name,
          unit: item.unit,
          price: item.price,
          quantity,
          category: item.category,
        };
      })
      .filter((x): x is OrderLineItem => x !== null)
      .slice(0, 25);
  }, [cart, catalog]);

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );
  const deliveryFee = cartItems.length > 0 ? FLAT_DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;

  const handleConfirmOrder = async () => {
    if (cartItems.length === 0) {
      setValidationError('Add at least one item to place a 15-minute order.');
      return;
    }
    if (!spotDetail.trim()) {
      setValidationError('Enter your room number or campus drop spot.');
      return;
    }
    if (!studentName.trim()) {
      setValidationError('Enter your name so the runner can reach you.');
      return;
    }

    setValidationError('');
    setSubmitting(true);
    try {
      const created = await onPlaceOrder({
        studentName: studentName.trim().slice(0, 100),
        studentPhone: (studentPhone.trim() || '9800000000').slice(0, 20),
        locationId: selectedLocation.id,
        locationName: selectedLocation.name,
        spotDetail: spotDetail.trim().slice(0, 160),
        paymentMethod,
        items: cartItems,
      });

      setConfirmedReceipt(created);
      setCopiedReceipt(false);
      onClearCart();
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyReceipt = async () => {
    if (!confirmedReceipt) return;
    const text = buildWhatsAppReceiptText(confirmedReceipt);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedReceipt(true);
      setTimeout(() => setCopiedReceipt(false), 2000);
    } catch {
      setCopiedReceipt(false);
    }
  };

  const estimatedEta = formatTargetWindow(now);

  return (
    <div className="space-y-6">
      {/* Page Intro Banner */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            DBS Global University (DGU) · Rajpur Road Hostels · Dehradun
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            15-minute campus micro-delivery, WhatsApp-simple.
          </h1>
        </div>
        <div className="flex items-center gap-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400 shrink-0">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Target window:{' '}
            <strong className="text-slate-900 dark:text-slate-100 tabular-nums">
              15 min
            </strong>
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <span className="font-medium">
            Flat fee:{' '}
            <strong className="text-slate-900 dark:text-slate-100 font-mono tabular-nums">
              {formatINR(FLAT_DELIVERY_FEE)}
            </strong>
          </span>
        </div>
      </section>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column: Location + Quick-Add Catalog */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Drop Location & Student Details */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  1. Hostel or Campus Drop Spot
                </h2>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Est. {selectedLocation.typicalMinutes}
              </span>
            </div>

            {/* Quick Location Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {HOSTEL_LOCATIONS.map((loc) => {
                const isSelected = loc.id === selectedLocationId;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => {
                      setSelectedLocationId(loc.id);
                      setConfirmedReceipt(null);
                    }}
                    className={`text-left px-3.5 py-2.5 min-h-[48px] rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50/80 dark:bg-emerald-950/60 border-emerald-600 dark:border-emerald-500 text-slate-900 dark:text-white'
                        : 'bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold truncate">
                        {loc.name}
                      </span>
                      {isSelected && (
                        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {loc.zone} · {loc.typicalMinutes}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Room / Spot & Student Details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="sm:col-span-3">
                <label
                  htmlFor="spot-detail"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Room Number / Campus Landmark
                </label>
                <input
                  id="spot-detail"
                  type="text"
                  maxLength={160}
                  value={spotDetail}
                  onChange={(e) => {
                    setSpotDetail(e.target.value);
                    setValidationError('');
                  }}
                  placeholder={selectedLocation.spotPlaceholder}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="student-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Student Name
                </label>
                <input
                  id="student-name"
                  type="text"
                  maxLength={100}
                  value={studentName}
                  onChange={(e) => {
                    setStudentName(e.target.value);
                    setValidationError('');
                  }}
                  placeholder="Your full name"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-emerald-600"
                />
              </div>

              <div>
                <label
                  htmlFor="student-phone"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  WhatsApp Number
                </label>
                <input
                  id="student-phone"
                  type="tel"
                  maxLength={20}
                  value={studentPhone}
                  onChange={(e) => setStudentPhone(e.target.value)}
                  placeholder="10-digit mobile"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-emerald-600"
                />
              </div>
            </div>

            {priorOrderCount > 0 && (
              <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                Welcome back, {studentName.split(' ')[0] || 'Student'} · {priorOrderCount} previous campus {priorOrderCount === 1 ? 'order' : 'orders'} on file
              </p>
            )}
          </section>

          {/* Step 2: Category Filter & Quick-Add Items */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                2. Quick-Add Campus Essentials
              </h2>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Maggi, Dolo, Print..."
                  aria-label="Search campus items"
                  className="w-full min-h-[42px] pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            {/* Category Filter Pills */}
            <div
              className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
              role="tablist"
              aria-label="Item categories"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'All'}
                onClick={() => setSelectedCategory('All')}
                className={`px-3.5 py-2 min-h-[40px] text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === 'All'
                    ? 'bg-slate-900 dark:bg-emerald-600 text-white border-slate-900 dark:border-emerald-600'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                All ({catalog.length})
              </button>
              {CATEGORIES.map((category) => {
                const Icon = getCategoryIcon(category);
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(category)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-slate-900 dark:bg-emerald-600 text-white border-slate-900 dark:border-emerald-600'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{category}</span>
                  </button>
                );
              })}
            </div>

            {/* Item Cards Grid */}
            {filteredCatalog.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  No matching items found
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Try another category or add a custom item via “Add Stock Item”.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredCatalog.map((item) => {
                  const qty = cart[item.id] ?? 0;
                  return (
                    <article
                      key={item.id}
                      className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 flex flex-col justify-between gap-3 transition-colors ${
                        qty > 0
                          ? 'border-emerald-600/70 dark:border-emerald-500/70 bg-emerald-50/20 dark:bg-emerald-950/25'
                          : 'border-slate-200 dark:border-slate-800'
                      } ${!item.inStock ? 'opacity-60' : ''}`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="truncate">
                            {item.category} · {item.vendor}
                          </span>
                          {item.isCustom && (
                            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold shrink-0">
                              <Sparkles className="w-3 h-3" />
                              Custom
                            </span>
                          )}
                        </div>
                        <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                          {item.name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.unit}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <span className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums">
                          {formatINR(item.price)}
                        </span>

                        {!item.inStock ? (
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-2.5 py-2">
                            Out of stock
                          </span>
                        ) : qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateCart(item.id, 1);
                              setConfirmedReceipt(null);
                              setValidationError('');
                            }}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 hover:bg-emerald-100 dark:hover:bg-emerald-900/70 border border-emerald-200 dark:border-emerald-800 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Add</span>
                          </button>
                        ) : (
                          <div className="inline-flex items-center bg-slate-900 dark:bg-emerald-600 text-white rounded-xl overflow-hidden">
                            <button
                              type="button"
                              aria-label={`Remove one ${item.name}`}
                              onClick={() => onUpdateCart(item.id, -1)}
                              className="min-w-[40px] min-h-[44px] flex items-center justify-center hover:bg-slate-800 dark:hover:bg-emerald-700 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 font-mono text-sm font-bold tabular-nums">
                              {qty}
                            </span>
                            <button
                              type="button"
                              aria-label={`Add one ${item.name}`}
                              onClick={() => onUpdateCart(item.id, 1)}
                              className="min-w-[40px] min-h-[44px] flex items-center justify-center hover:bg-slate-800 dark:hover:bg-emerald-700 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: WhatsApp-Style Quick Order Summary & Receipt */}
        <aside className="lg:col-span-5 lg:sticky lg:top-22">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
            {/* WhatsApp-style Header */}
            <div className="bg-emerald-900 dark:bg-emerald-950 text-white px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-emerald-700 flex items-center justify-center font-display font-extrabold text-sm shrink-0">
                  CG
                </div>
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold truncate">
                    CampusGo Express Bot
                  </p>
                  <p className="text-xs text-emerald-200 truncate">
                    15-min delivery · Target by {estimatedEta}
                  </p>
                </div>
              </div>
              {cartItems.length > 0 && !confirmedReceipt && (
                <button
                  type="button"
                  onClick={onClearCart}
                  title="Clear cart"
                  aria-label="Clear cart"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center text-emerald-200 hover:text-white hover:bg-emerald-800 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Chat Canvas */}
            <div className="bg-[#EFEAE2] dark:bg-[#0B141A] p-4 space-y-3">
              {/* Incoming Location Prompt Bubble */}
              <div className="bg-white dark:bg-[#202C33] rounded-2xl rounded-tl-xs p-3.5 border border-black/5 dark:border-white/10 max-w-[92%] space-y-1">
                <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                  Drop Destination
                </p>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {selectedLocation.name}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {spotDetail.trim() || 'Enter room / spot on the left'} · Target 15-min window (by {estimatedEta})
                </p>
              </div>

              {/* Confirmed WhatsApp Receipt View OR Active Cart Summary */}
              {confirmedReceipt ? (
                <div className="space-y-3">
                  {/* Outgoing Student Confirmation Bubble */}
                  <div className="ml-auto bg-[#D9FDD3] dark:bg-[#005C4B] rounded-2xl rounded-tr-xs p-4 border border-emerald-200 dark:border-emerald-800 max-w-[95%] space-y-2.5">
                    <div className="flex items-center justify-between gap-2 border-b border-emerald-900/10 dark:border-white/10 pb-2">
                      <span className="font-display text-xs font-bold text-emerald-900 dark:text-emerald-200">
                        ORDER CONFIRMED
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                        {confirmedReceipt.id}
                      </span>
                    </div>

                    <div className="text-xs text-slate-800 dark:text-slate-100 space-y-1">
                      <p>
                        <strong>Drop:</strong> {confirmedReceipt.locationName} ({confirmedReceipt.spotDetail})
                      </p>
                      <p>
                        <strong>ETA Window:</strong> 15 mins (by{' '}
                        <span className="font-mono tabular-nums">
                          {formatTargetWindow(confirmedReceipt.timestamps.orderedAt)}
                        </span>
                        )
                      </p>
                    </div>

                    <div className="border-t border-b border-emerald-900/10 dark:border-white/10 py-2 space-y-1">
                      {confirmedReceipt.items.map((item) => (
                        <div
                          key={item.itemId}
                          className="flex items-center justify-between gap-2 text-xs text-slate-900 dark:text-slate-100"
                        >
                          <span className="truncate">
                            {item.name} × {item.quantity}
                          </span>
                          <span className="font-mono tabular-nums shrink-0">
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-emerald-200 pt-1">
                        <span>Runner Fee</span>
                        <span className="font-mono tabular-nums">
                          {formatINR(confirmedReceipt.deliveryFee)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700 dark:text-emerald-100">
                        Total ({confirmedReceipt.paymentMethod})
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                          {formatINR(confirmedReceipt.total)}
                        </span>
                        <CheckCheck className="w-4 h-4 text-sky-600 dark:text-sky-300" />
                      </div>
                    </div>
                  </div>

                  {/* Automated Runner Dispatch Reply */}
                  <div className="bg-white dark:bg-[#202C33] rounded-2xl rounded-tl-xs p-3.5 border border-black/5 dark:border-white/10 max-w-[92%] space-y-1">
                    <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                      CampusGo Dispatch · {formatClockTime(confirmedReceipt.timestamps.orderedAt)}
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      Got it, {confirmedReceipt.studentName.split(' ')[0]}! Your order{' '}
                      <span className="font-mono font-semibold">{confirmedReceipt.id}</span> is synced in Firestore under{' '}
                      <strong>Pending Pickup</strong> on the Runner Dispatch Board.
                    </p>
                  </div>

                  {/* Receipt Actions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleCopyReceipt}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl cursor-pointer"
                    >
                      {copiedReceipt ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <span>Receipt Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy WhatsApp Text</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={onGoToDispatch}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs font-semibold bg-slate-900 dark:bg-emerald-600 text-white hover:bg-slate-800 dark:hover:bg-emerald-700 rounded-xl cursor-pointer"
                    >
                      <span>Track on Dispatch</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setConfirmedReceipt(null)}
                    className="w-full min-h-[40px] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white underline underline-offset-2 cursor-pointer"
                  >
                    Place another student order
                  </button>
                </div>
              ) : cartItems.length === 0 ? (
                <div className="bg-white/95 dark:bg-[#202C33] rounded-2xl p-6 text-center space-y-2 border border-black/5 dark:border-white/10">
                  <ShoppingBag className="w-7 h-7 text-slate-400 dark:text-slate-500 mx-auto" />
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    Your quick-order basket is empty
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tap “Add” on any item to build a WhatsApp-style order summary.
                  </p>
                </div>
              ) : (
                <div className="bg-white dark:bg-[#202C33] rounded-2xl p-4 border border-black/5 dark:border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Itemized Order Summary ({cartItems.reduce((s, i) => s + i.quantity, 0)} items)
                    </span>
                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      15-min SLA
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-700/60">
                    {cartItems.map((item) => (
                      <div
                        key={item.itemId}
                        className="py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                            {formatINR(item.price)} × {item.quantity}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="inline-flex items-center border border-slate-200 dark:border-slate-700 rounded-lg">
                            <button
                              type="button"
                              aria-label={`Decrease ${item.name}`}
                              onClick={() => onUpdateCart(item.itemId, -1)}
                              className="min-w-[32px] min-h-[36px] flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase ${item.name}`}
                              onClick={() => onUpdateCart(item.itemId, 1)}
                              className="min-w-[32px] min-h-[36px] flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 w-14 text-right tabular-nums">
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Totals */}
                  <div className="pt-2.5 border-t border-slate-200 dark:border-slate-700/60 space-y-1.5 text-sm">
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Item Subtotal</span>
                      <span className="font-mono tabular-nums">{formatINR(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Campus Runner Fee</span>
                      <span className="font-mono tabular-nums">{formatINR(deliveryFee)}</span>
                    </div>
                    <div className="flex justify-between text-base font-bold text-slate-900 dark:text-white pt-1">
                      <span>Total Payable</span>
                      <span className="font-mono tabular-nums">{formatINR(total)}</span>
                    </div>
                  </div>
                </div>
              )}

              {validationError && (
                <p
                  className="text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/70 border border-red-200 dark:border-red-900 rounded-xl px-3 py-2"
                  role="alert"
                >
                  {validationError}
                </p>
              )}
            </div>

            {/* Bottom Payment & Confirm Bar */}
            {!confirmedReceipt && (
              <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Payment method">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={paymentMethod === 'UPI'}
                    onClick={() => setPaymentMethod('UPI')}
                    className={`min-h-[42px] px-3 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                      paymentMethod === 'UPI'
                        ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-600 dark:border-emerald-500 text-emerald-900 dark:text-emerald-200'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    UPI (GPay / PhonePe)
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={paymentMethod === 'Cash'}
                    onClick={() => setPaymentMethod('Cash')}
                    className={`min-h-[42px] px-3 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                      paymentMethod === 'Cash'
                        ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-600 dark:border-emerald-500 text-emerald-900 dark:text-emerald-200'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    Cash on Delivery
                  </button>
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmOrder}
                  className="w-full min-h-[48px] px-4 py-3 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>
                    {submitting
                      ? 'Saving Order...'
                      : `Confirm Order (${paymentMethod === 'UPI' ? 'UPI' : 'Cash'})${
                          cartItems.length > 0 ? ` · ${formatINR(total)}` : ''
                        }`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

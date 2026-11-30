import React, { useState } from 'react';
import { PackagePlus, X } from 'lucide-react';
import { CATEGORIES } from '../data/seedData';
import { CatalogItem, Category } from '../types/campusgo';
import { formatINR } from '../utils/time';

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  catalog: CatalogItem[];
  currentUserUid: string;
  isAdmin: boolean;
  onAddItem: (item: Omit<CatalogItem, 'id' | 'inStock' | 'isCustom'>) => void;
  onToggleStock: (itemId: string) => void;
}

export function AddItemModal({
  isOpen,
  onClose,
  catalog,
  currentUserUid,
  isAdmin,
  onAddItem,
  onToggleStock,
}: AddItemModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('Snacks & Drinks');
  const [price, setPrice] = useState('40');
  const [unit, setUnit] = useState('1 Pack');
  const [vendor, setVendor] = useState('DGU Night Canteen');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!name.trim()) {
      setError('Enter an item name.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Enter a valid price in ₹.');
      return;
    }

    onAddItem({
      name: name.trim(),
      category,
      price: Math.round(numericPrice),
      unit: unit.trim() || '1 Unit',
      vendor: vendor.trim() || 'Campus Partner Store',
    });

    setName('');
    setPrice('40');
    setUnit('1 Pack');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-item-title"
    >
      <div className="w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Mobile sheet drag handle */}
        <div className="sm:hidden w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-3" />

        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <PackagePlus className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="add-item-title"
                className="font-display text-base font-bold text-slate-900 dark:text-white"
              >
                Add Quick Item / Vendor Stock
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Saved to Firestore · appears immediately in Student Order
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="item-name"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Item Name
              </label>
              <input
                id="item-name"
                type="text"
                maxLength={120}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                placeholder="e.g. Red Bull Energy 250ml or Lab Record Book"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="item-category"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Category
                </label>
                <select
                  id="item-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-emerald-600"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="item-price"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Unit Price (₹)
                </label>
                <input
                  id="item-price"
                  type="number"
                  min="1"
                  max="50000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-emerald-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="item-unit"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Unit / Pack Size
                </label>
                <input
                  id="item-unit"
                  type="text"
                  maxLength={60}
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="e.g. 250ml Can"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-emerald-600"
                />
              </div>

              <div>
                <label
                  htmlFor="item-vendor"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Pickup Vendor
                </label>
                <input
                  id="item-vendor"
                  type="text"
                  maxLength={80}
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  placeholder="e.g. Rajpur Mart"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-emerald-600"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[46px] px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] rounded-xl transition-all cursor-pointer"
            >
              Add Item to Campus Catalog
            </button>
          </form>

          {/* Quick Vendor Stock Toggles */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Vendor Stock Availability ({catalog.filter((c) => c.inStock).length}/{catalog.length} in stock)
              </h3>
            </div>
            <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
              {catalog.map((item) => {
                const canToggle =
                  isAdmin || !item.createdByUid || item.createdByUid === currentUserUid;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between px-3.5 py-2.5 text-sm"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {item.category} ·{' '}
                        <span className="font-mono tabular-nums">
                          {formatINR(item.price)}
                        </span>{' '}
                        · {item.vendor}
                      </p>
                    </div>
                    {canToggle ? (
                      <button
                        type="button"
                        onClick={() => onToggleStock(item.id)}
                        className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          item.inStock
                            ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/70'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {item.inStock ? 'In Stock' : 'Out of Stock'}
                      </button>
                    ) : (
                      <span className="px-2.5 py-1 text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                        {item.inStock ? 'In Stock' : 'Out of Stock'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

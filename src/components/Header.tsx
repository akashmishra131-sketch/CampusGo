import { User } from 'firebase/auth';
import {
  ClipboardList,
  LogOut,
  Moon,
  Plus,
  ShoppingBag,
  Sun,
  TrendingUp,
} from 'lucide-react';
import { ThemeMode, ViewMode } from '../types/campusgo';

interface HeaderProps {
  activeView: ViewMode;
  onChangeView: (view: ViewMode) => void;
  activeOrderCount: number;
  cartItemCount: number;
  pendingConfirmCount: number;
  onOpenAddItem: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  user: User;
  onSignOut: () => void;
}

export function Header({
  activeView,
  onChangeView,
  activeOrderCount,
  cartItemCount,
  pendingConfirmCount,
  onOpenAddItem,
  theme,
  onToggleTheme,
  user,
  onSignOut,
}: HeaderProps) {
  const firstName = user.displayName?.split(' ')[0] || 'Student';

  return (
    <>
      {/* Desktop & Mobile Top Bar */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 md:sticky md:top-0 z-30 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onChangeView('order')}
            className="font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-md cursor-pointer"
          >
            CampusGo
          </button>

          {/* Zone 2: Single-line Navigation Links (Desktop) */}
          <nav
            aria-label="Primary workspace views"
            className="hidden md:flex items-center gap-7"
          >
            <button
              type="button"
              onClick={() => onChangeView('order')}
              className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-md ${
                activeView === 'order'
                  ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Student Order{cartItemCount > 0 ? ` (${cartItemCount})` : ''}
              {activeView === 'order' && (
                <span className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-emerald-600 dark:bg-emerald-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onChangeView('dispatch')}
              className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-md ${
                activeView === 'dispatch'
                  ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Dispatch Board{activeOrderCount > 0 ? ` (${activeOrderCount})` : ''}
              {activeView === 'dispatch' && (
                <span className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-emerald-600 dark:bg-emerald-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onChangeView('metrics')}
              className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-md ${
                activeView === 'metrics'
                  ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Delivery & Metrics
              {pendingConfirmCount > 0 ? ` (${pendingConfirmCount})` : ''}
              {activeView === 'metrics' && (
                <span className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-emerald-600 dark:bg-emerald-400" />
              )}
            </button>
          </nav>

          {/* Zone 3: Theme Switch, Account Sign-out & Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600" />
              )}
            </button>

            <button
              type="button"
              onClick={onSignOut}
              title={`Signed in as ${user.email || firstName}. Click to sign out.`}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[40px] text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={firstName}
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 rounded-full object-cover shrink-0"
                />
              ) : null}
              <span className="hidden sm:inline max-w-[90px] truncate">
                {firstName}
              </span>
              <LogOut className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            </button>

            <button
              type="button"
              onClick={onOpenAddItem}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-white bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-700 active:scale-[0.98] rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Stock Item</span>
              <span className="sm:hidden">Stock</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Thumb-Zone Navigation */}
      <nav
        aria-label="Mobile view switcher"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800"
      >
        <div className="grid grid-cols-3 h-[60px]">
          <button
            type="button"
            onClick={() => onChangeView('order')}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer ${
              activeView === 'order'
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 px-1 min-w-[16px] h-4 flex items-center justify-center text-[10px] font-bold bg-emerald-600 text-white rounded-full tabular-nums">
                  {cartItemCount}
                </span>
              )}
            </div>
            <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
              Order
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeView('dispatch')}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer ${
              activeView === 'dispatch'
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <div className="relative">
              <ClipboardList className="w-5 h-5" />
              {activeOrderCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 px-1 min-w-[16px] h-4 flex items-center justify-center text-[10px] font-bold bg-slate-900 dark:bg-slate-700 text-white rounded-full tabular-nums">
                  {activeOrderCount}
                </span>
              )}
            </div>
            <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
              Dispatch
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeView('metrics')}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer ${
              activeView === 'metrics'
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <div className="relative">
              <TrendingUp className="w-5 h-5" />
              {pendingConfirmCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 px-1 min-w-[16px] h-4 flex items-center justify-center text-[10px] font-bold bg-amber-600 text-white rounded-full tabular-nums">
                  {pendingConfirmCount}
                </span>
              )}
            </div>
            <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
              Metrics
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}

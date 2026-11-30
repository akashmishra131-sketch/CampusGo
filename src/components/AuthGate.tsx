import { useState } from 'react';
import { Clock, Moon, ShieldCheck, Sun, Zap } from 'lucide-react';
import { ThemeMode } from '../types/campusgo';

interface AuthGateProps {
  onSignInWithGoogle: () => Promise<void>;
  theme: ThemeMode;
  onToggleTheme: () => void;
  authError: string | null;
}

export function AuthGate({
  onSignInWithGoogle,
  theme,
  onToggleTheme,
  authError,
}: AuthGateProps) {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    try {
      await onSignInWithGoogle();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Minimal Top Bar */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
          <span className="font-display text-xl font-extrabold tracking-tight whitespace-nowrap shrink-0">
            CampusGo
          </span>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-2 px-3.5 min-h-[40px] text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-600" />
                <span>Dark Mode</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Sign-In Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              DBS Global University (DGU) · Rajpur Road Hostels · Dehradun
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white text-balance">
              15-minute campus micro-delivery, synced live.
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Sign in with Google to place WhatsApp-style hostel orders, track runner dispatch in real time, and confirm doorstep deliveries.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 space-y-1">
              <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                WhatsApp Flow
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Quick hostel & spot ordering
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 space-y-1">
              <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                15-Min SLA
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Live Firestore runner timers
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 space-y-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Verified Access
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Google Auth & private PII
              </p>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 rounded-xl px-3.5 py-2.5"
            >
              {authError}
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handleClick}
            className="w-full min-h-[48px] px-5 py-3 text-sm font-bold text-white bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60 rounded-xl transition-all flex items-center justify-center gap-3 cursor-pointer"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0 7.31 0 3.26 2.69 1.27 6.61l3.66 2.84C5.8 6.89 8.65 5 12 5z"
              />
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.76 2.91c2.2-2.03 3.66-5.02 3.66-8.73z"
              />
              <path
                fill="#FBBC05"
                d="M4.93 14.55c-.22-.66-.35-1.36-.35-2.05s.13-1.39.35-2.05L1.27 7.61C.46 9.23 0 11.06 0 13s.46 3.77 1.27 5.39l3.66-2.84z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.76-2.91c-1.08.72-2.45 1.16-4.17 1.16-3.35 0-6.2-1.89-7.07-4.45l-3.66 2.84C3.26 21.31 7.31 24 12 24z"
              />
            </svg>
            <span>{loading ? 'Signing in...' : 'Continue with Google'}</span>
          </button>
        </div>
      </main>
    </div>
  );
}

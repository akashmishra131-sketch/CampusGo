import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageSquareHeart,
  Repeat,
  ShoppingBag,
  Star,
  Target,
} from 'lucide-react';
import { CampusOrder } from '../types/campusgo';
import {
  formatClockTime,
  formatINR,
  formatShortMinutes,
  getElapsedMs,
  PILOT_SLA_TARGET_PERCENT,
  SLA_TARGET_MINUTES,
} from '../utils/time';

interface DeliveryMetricsViewProps {
  orders: CampusOrder[];
  onSubmitDeliveryConfirmation: (
    orderId: string,
    rating: number,
    note: string
  ) => Promise<void>;
  now: number;
}

const PRESET_NOTES = [
  'Super fast right to my hostel door!',
  'Hot & intact, runner called at gate.',
  'Lifesaver between classes at DGU.',
];

export function DeliveryMetricsView({
  orders,
  onSubmitDeliveryConfirmation,
  now,
}: DeliveryMetricsViewProps) {
  const metrics = useMemo(() => {
    const totalOrders = orders.length;
    const deliveredOrders = orders.filter((o) => o.status === 'Delivered');
    const withinSlaCount = deliveredOrders.filter((o) => {
      const mins = getElapsedMs(o, now) / 60000;
      return mins <= SLA_TARGET_MINUTES;
    }).length;

    const slaPercent =
      deliveredOrders.length > 0
        ? Math.round((withinSlaCount / deliveredOrders.length) * 100)
        : 100;

    const phoneOrderCounts = new Map<string, number>();
    for (const order of orders) {
      const key =
        order.studentPhone.replace(/\D/g, '').slice(-10) || order.studentName;
      phoneOrderCounts.set(key, (phoneOrderCounts.get(key) ?? 0) + 1);
    }

    let repeatOrderCount = 0;
    let repeatStudentCount = 0;
    phoneOrderCounts.forEach((count) => {
      if (count > 1) {
        repeatStudentCount += 1;
        repeatOrderCount += count - 1;
      }
    });

    const avgMinutes =
      deliveredOrders.length > 0
        ? deliveredOrders.reduce(
            (acc, o) => acc + getElapsedMs(o, now) / 60000,
            0
          ) / deliveredOrders.length
        : 0;

    const ratedOrders = orders.filter((o) => o.feedback);
    const avgRating =
      ratedOrders.length > 0
        ? ratedOrders.reduce((acc, o) => acc + (o.feedback?.rating ?? 0), 0) /
          ratedOrders.length
        : 0;

    return {
      totalOrders,
      activeOrders: totalOrders - deliveredOrders.length,
      deliveredCount: deliveredOrders.length,
      withinSlaCount,
      slaPercent,
      meetsSlaTarget: slaPercent >= PILOT_SLA_TARGET_PERCENT,
      repeatOrderCount,
      repeatStudentCount,
      avgMinutes,
      ratedCount: ratedOrders.length,
      avgRating,
    };
  }, [orders, now]);

  const confirmableOrders = useMemo(() => {
    return orders
      .filter((o) => !o.feedback)
      .sort((a, b) => {
        const rank = (s: CampusOrder['status']) =>
          s === 'Delivered'
            ? 0
            : s === 'Out to Hostel'
            ? 1
            : s === 'Picked Up'
            ? 2
            : 3;
        return rank(a.status) - rank(b.status);
      });
  }, [orders]);

  const confirmedReviews = useMemo(() => {
    return orders
      .filter((o) => Boolean(o.feedback))
      .sort(
        (a, b) =>
          (b.feedback?.confirmedAt ?? 0) - (a.feedback?.confirmedAt ?? 0)
      );
  }, [orders]);

  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [rating, setRating] = useState<number>(5);
  const [note, setNote] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [justSubmittedId, setJustSubmittedId] = useState<string | null>(null);

  const activeOrderToConfirm = useMemo(() => {
    if (confirmableOrders.length === 0) return null;
    return (
      confirmableOrders.find((o) => o.id === selectedOrderId) ??
      confirmableOrders[0]
    );
  }, [confirmableOrders, selectedOrderId]);

  const handleConfirmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrderToConfirm) return;
    setSubmitting(true);
    try {
      await onSubmitDeliveryConfirmation(
        activeOrderToConfirm.id,
        rating,
        (note.trim() || 'Confirmed doorstep delivery on time.').slice(0, 400)
      );
      setJustSubmittedId(activeOrderToConfirm.id);
      setNote('');
      setRating(5);
      setSelectedOrderId('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <section className="space-y-1 pb-3 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
          DGU & Rajpur Road Pilot Validation Metrics
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
          Doorstep Confirmation & Pilot Scoreboard
        </h1>
      </section>

      {/* 4-Column Pilot Summary Bar */}
      <section
        aria-label="Pilot metrics summary"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {/* Total Orders */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-slate-400 dark:text-slate-500" />
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {metrics.totalOrders}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {metrics.deliveredCount} delivered · {metrics.activeOrders} active
          </p>
        </div>

        {/* % Delivered Within 15 Min */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Within 15m SLA</span>
            <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="flex flex-wrap items-baseline gap-2">
            <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
              {metrics.slaPercent}%
            </p>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-md border ${
                metrics.meetsSlaTarget
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
              }`}
            >
              {metrics.meetsSlaTarget ? 'Target ≥85% met' : 'Target ≥85%'}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {metrics.withinSlaCount} of {metrics.deliveredCount} completed ≤ 15 min
          </p>
        </div>

        {/* Repeat Order Count */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Repeat Order Count</span>
            <Repeat className="w-4 h-4 text-slate-400 dark:text-slate-500" />
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {metrics.repeatOrderCount}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Across {metrics.repeatStudentCount} returning campus students
          </p>
        </div>

        {/* Avg Fulfillment & Rating */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Avg Speed & Rating</span>
            <Clock className="w-4 h-4 text-slate-400 dark:text-slate-500" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
              {metrics.deliveredCount > 0 ? `${metrics.avgMinutes.toFixed(1)}m` : '—'}
            </p>
            <span className="text-sm font-semibold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1 tabular-nums">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              {metrics.ratedCount > 0 ? metrics.avgRating.toFixed(1) : '—'}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {metrics.ratedCount} verified doorstep ratings
          </p>
        </div>
      </section>

      {/* Main 2-Column Section: Confirm Doorstep Delivery + Verified Feedback Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Student Doorstep Confirmation & Rating Form */}
        <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Confirm Doorstep Delivery
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Verify handoff at your room or gate and rate the 15-min experience.
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-400 tabular-nums">
              {confirmableOrders.length} pending
            </span>
          </div>

          {justSubmittedId && (
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl px-3.5 py-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Doorstep confirmation & rating saved in Firestore for {justSubmittedId}.
              </span>
            </div>
          )}

          {!activeOrderToConfirm ? (
            <div className="py-8 text-center space-y-2 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                All orders are confirmed and rated
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Place a new student order to test doorstep confirmation.
              </p>
            </div>
          ) : (
            <form onSubmit={handleConfirmSubmit} className="space-y-4">
              {/* Order Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Select Order to Confirm
                </label>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-0.5">
                  {confirmableOrders.map((order) => {
                    const isSelected = order.id === activeOrderToConfirm.id;
                    return (
                      <button
                        key={order.id}
                        type="button"
                        onClick={() => setSelectedOrderId(order.id)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/60 border-emerald-600 dark:border-emerald-500'
                            : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                            {order.id} · {order.studentName}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                              order.status === 'Delivered'
                                ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                : 'bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 truncate">
                          {order.locationName} ({order.spotDetail}) ·{' '}
                          <span className="font-mono tabular-nums">
                            {formatINR(order.total)}
                          </span>
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 1-5 Star Rating */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Delivery Experience Rating ({rating} / 5 Stars)
                </span>
                <div className="flex items-center gap-2" role="radiogroup" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((starValue) => (
                    <button
                      key={starValue}
                      type="button"
                      role="radio"
                      aria-checked={rating === starValue}
                      aria-label={`${starValue} star${starValue > 1 ? 's' : ''}`}
                      onClick={() => setRating(starValue)}
                      className={`min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                        starValue <= rating
                          ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-500'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-300 dark:text-slate-600 hover:text-slate-400'
                      }`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          starValue <= rating ? 'fill-amber-400' : ''
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Feedback Note */}
              <div className="space-y-2">
                <label
                  htmlFor="feedback-note"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Short Feedback Note
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_NOTES.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setNote(preset)}
                      className="px-2.5 py-1.5 text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition-colors cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <textarea
                  id="feedback-note"
                  rows={2}
                  maxLength={400}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional: How was the runner handoff or speed?"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-emerald-600"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] px-4 py-3 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'Confirming...'
                    : `Confirm Doorstep Delivery (${activeOrderToConfirm.id})`}
                </span>
              </button>
            </form>
          )}
        </section>

        {/* Right: Confirmed Delivery Feedback Log */}
        <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquareHeart className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Verified Student Feedback
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {confirmedReviews.length} confirmed
            </span>
          </div>

          {confirmedReviews.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No confirmed deliveries yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {confirmedReviews.map((order) => {
                const durationMs = getElapsedMs(order, now);
                const mins = Math.max(1, Math.round(durationMs / 60000));
                const withinSla = mins <= SLA_TARGET_MINUTES;

                return (
                  <article key={order.id} className="py-3.5 first:pt-1 last:pb-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                          {order.studentName}
                        </span>
                        <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                          {order.id}
                        </span>
                      </div>

                      <div
                        className="flex items-center gap-0.5 shrink-0"
                        aria-label={`${order.feedback?.rating} out of 5 stars`}
                      >
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-3.5 h-3.5 ${
                              idx < (order.feedback?.rating ?? 0)
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-slate-200 dark:text-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {order.locationName} · {order.spotDetail}
                    </p>

                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                      “{order.feedback?.note}”
                    </p>

                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-0.5">
                      <span
                        className={`font-semibold tabular-nums ${
                          withinSla
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {formatShortMinutes(durationMs)} ·{' '}
                        {withinSla ? 'Within 15m SLA' : 'Over 15m SLA'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        Confirmed {formatClockTime(order.feedback!.confirmedAt)}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

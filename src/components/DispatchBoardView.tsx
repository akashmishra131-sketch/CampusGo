import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bike,
  CheckCircle2,
  Clock,
  Package,
  Plus,
  RotateCcw,
  Search,
  UserCheck,
} from 'lucide-react';
import { CampusOrder, OrderStatus } from '../types/campusgo';
import {
  formatClockTime,
  formatDuration,
  formatINR,
  getElapsedMs,
  getNextStatus,
  getNextStatusActionLabel,
  getSlaStatus,
  SLA_TARGET_MINUTES,
} from '../utils/time';

interface DispatchBoardViewProps {
  orders: CampusOrder[];
  now: number;
  onAdvanceOrderStatus: (orderId: string) => void;
  onOpenAddItem: () => void;
  onResetDemoData: () => void;
}

const STATUS_ORDER: OrderStatus[] = [
  'Pending Pickup',
  'Picked Up',
  'Out to Hostel',
  'Delivered',
];

function getStatusBadgeStyles(status: OrderStatus) {
  switch (status) {
    case 'Pending Pickup':
      return {
        wrapper:
          'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
        icon: Clock,
      };
    case 'Picked Up':
      return {
        wrapper:
          'bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800',
        icon: Package,
      };
    case 'Out to Hostel':
      return {
        wrapper:
          'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
        icon: Bike,
      };
    case 'Delivered':
      return {
        wrapper:
          'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
        icon: CheckCircle2,
      };
  }
}

export function DispatchBoardView({
  orders,
  now,
  onAdvanceOrderStatus,
  onOpenAddItem,
  onResetDemoData,
}: DispatchBoardViewProps) {
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'Active' | 'All'>(
    'All'
  );
  const [search, setSearch] = useState('');

  const counts = useMemo(() => {
    const active = orders.filter((o) => o.status !== 'Delivered').length;
    return {
      All: orders.length,
      Active: active,
      'Pending Pickup': orders.filter((o) => o.status === 'Pending Pickup').length,
      'Picked Up': orders.filter((o) => o.status === 'Picked Up').length,
      'Out to Hostel': orders.filter((o) => o.status === 'Out to Hostel').length,
      Delivered: orders.filter((o) => o.status === 'Delivered').length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...orders]
      .sort((a, b) => {
        const aDone = a.status === 'Delivered' ? 1 : 0;
        const bDone = b.status === 'Delivered' ? 1 : 0;
        if (aDone !== bDone) return aDone - bDone;
        return b.timestamps.orderedAt - a.timestamps.orderedAt;
      })
      .filter((order) => {
        const matchesStatus =
          statusFilter === 'All'
            ? true
            : statusFilter === 'Active'
            ? order.status !== 'Delivered'
            : order.status === statusFilter;

        const matchesSearch =
          !q ||
          order.id.toLowerCase().includes(q) ||
          order.studentName.toLowerCase().includes(q) ||
          order.locationName.toLowerCase().includes(q) ||
          order.spotDetail.toLowerCase().includes(q);

        return matchesStatus && matchesSearch;
      });
  }, [orders, statusFilter, search]);

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            Live Runner & Vendor Operations · 15-Min SLA Tracking
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            Runner & Vendor Dispatch Board
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenAddItem}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] text-xs sm:text-sm font-semibold text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/70 hover:bg-emerald-100 dark:hover:bg-emerald-900/70 border border-emerald-200 dark:border-emerald-800 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Quick Item / Stock</span>
          </button>

          <button
            type="button"
            onClick={onResetDemoData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </section>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Filter dispatch orders by status"
        >
          {(['All', 'Active', ...STATUS_ORDER] as const).map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-2 min-h-[40px] text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  active
                    ? 'bg-slate-900 dark:bg-emerald-600 text-white border-slate-900 dark:border-emerald-600'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {tab} ({counts[tab]})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, hostel, student..."
            aria-label="Search dispatch orders"
            className="w-full min-h-[42px] pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-emerald-600"
          />
        </div>
      </div>

      {/* Dispatch Cards Grid */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-2">
          <p className="font-display text-base font-bold text-slate-900 dark:text-white">
            No orders in this status queue
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Switch tabs or place a new order from the Student Order flow.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredOrders.map((order) => {
            const elapsedMs = getElapsedMs(order, now);
            const sla = getSlaStatus(order, now);
            const nextStatus = getNextStatus(order.status);
            const nextLabel = getNextStatusActionLabel(order.status);
            const statusStyle = getStatusBadgeStyles(order.status);
            const StatusIcon = statusStyle.icon;

            const progressPercent = Math.min(
              100,
              Math.round((sla.elapsedMinutes / SLA_TARGET_MINUTES) * 100)
            );

            const slaBadgeClass =
              sla.state === 'met' || sla.state === 'on_track'
                ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800'
                : sla.state === 'warning'
                ? 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800'
                : 'text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border-red-200 dark:border-red-800';

            const slaBarColor =
              sla.state === 'met' || sla.state === 'on_track'
                ? 'bg-emerald-600 dark:bg-emerald-500'
                : sla.state === 'warning'
                ? 'bg-amber-500'
                : 'bg-red-600 dark:bg-red-500';

            return (
              <article
                key={order.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                {/* Card Top: Order ID + Status Badge */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                        {order.id}
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-600">·</span>
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate">
                        {order.paymentMethod}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 ${statusStyle.wrapper}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" />
                      <span>{order.status}</span>
                    </span>
                  </div>

                  {/* Location & Student */}
                  <div className="space-y-0.5">
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {order.locationName}
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300">
                      {order.spotDetail}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 pt-0.5">
                      {order.studentName} ·{' '}
                      <span className="font-mono tabular-nums">
                        {order.studentPhone}
                      </span>
                      {order.runnerName && (
                        <>
                          {' '}
                          · Runner:{' '}
                          <strong className="text-slate-700 dark:text-slate-200">
                            {order.runnerName}
                          </strong>
                        </>
                      )}
                    </p>
                  </div>

                  {/* 15-Minute SLA Timer & Progress */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {sla.state === 'breached' && (
                          <AlertTriangle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
                        )}
                        <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                          {formatDuration(elapsedMs)} / 15m SLA
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 text-[11px] font-semibold rounded-md border whitespace-nowrap ${slaBadgeClass}`}
                      >
                        {sla.label}
                      </span>
                    </div>

                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${slaBarColor}`}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Items Summary */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                    {order.items.map((item) => (
                      <div
                        key={item.itemId}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="text-slate-700 dark:text-slate-300 truncate">
                          <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                            {item.quantity}×
                          </span>{' '}
                          {item.name}
                        </span>
                        <span className="font-mono text-slate-600 dark:text-slate-400 tabular-nums shrink-0">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between pt-1.5 text-xs font-bold text-slate-900 dark:text-white border-t border-slate-100 dark:border-slate-800">
                      <span>Order Total (incl. ₹{order.deliveryFee} fee)</span>
                      <span className="font-mono tabular-nums">
                        {formatINR(order.total)}
                      </span>
                    </div>
                  </div>

                  {/* Timestamp Log */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                      Timestamp Log
                    </p>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      <div>Ordered: {formatClockTime(order.timestamps.orderedAt)}</div>
                      <div>
                        Picked:{' '}
                        {order.timestamps.pickedUpAt
                          ? formatClockTime(order.timestamps.pickedUpAt)
                          : '—'}
                      </div>
                      <div>
                        Out:{' '}
                        {order.timestamps.outToHostelAt
                          ? formatClockTime(order.timestamps.outToHostelAt)
                          : '—'}
                      </div>
                      <div>
                        Delivered:{' '}
                        {order.timestamps.deliveredAt
                          ? formatClockTime(order.timestamps.deliveredAt)
                          : '—'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* One-Click Advance CTA */}
                <div className="pt-2">
                  {nextStatus && nextLabel ? (
                    <button
                      type="button"
                      onClick={() => onAdvanceOrderStatus(order.id)}
                      className="w-full min-h-[44px] px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 dark:bg-emerald-600 hover:bg-emerald-700 dark:hover:bg-emerald-700 active:scale-[0.99] rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>{nextLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <div className="w-full min-h-[44px] px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center justify-center gap-1.5">
                      <UserCheck className="w-4 h-4" />
                      <span>
                        {order.feedback
                          ? `Confirmed by student · ${order.feedback.rating}★`
                          : 'Delivered · Awaiting student confirmation'}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { CampusOrder, OrderStatus } from '../types/campusgo';

export const SLA_TARGET_MINUTES = 15;
export const PILOT_SLA_TARGET_PERCENT = 85;
export const FLAT_DELIVERY_FEE = 10;

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatClockTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatTargetWindow(orderedAt: number): string {
  const eta = orderedAt + SLA_TARGET_MINUTES * 60 * 1000;
  return formatClockTime(eta);
}

export function getElapsedMs(order: CampusOrder, now: number): number {
  const end = order.timestamps.deliveredAt ?? now;
  return Math.max(0, end - order.timestamps.orderedAt);
}

export function getElapsedMinutes(order: CampusOrder, now: number): number {
  return getElapsedMs(order, now) / 60000;
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}

export function formatShortMinutes(ms: number): string {
  const mins = Math.max(1, Math.round(ms / 60000));
  return `${mins} min`;
}

export type SlaState = 'met' | 'on_track' | 'warning' | 'breached';

export function getSlaStatus(
  order: CampusOrder,
  now: number
): { state: SlaState; label: string; elapsedMinutes: number } {
  const elapsedMinutes = getElapsedMinutes(order, now);

  if (order.status === 'Delivered') {
    if (elapsedMinutes <= SLA_TARGET_MINUTES) {
      return {
        state: 'met',
        label: `Delivered in ${Math.max(1, Math.round(elapsedMinutes))}m · Within 15m SLA`,
        elapsedMinutes,
      };
    }
    return {
      state: 'breached',
      label: `Delivered in ${Math.round(elapsedMinutes)}m · Over 15m SLA`,
      elapsedMinutes,
    };
  }

  if (elapsedMinutes > SLA_TARGET_MINUTES) {
    return {
      state: 'breached',
      label: `Over 15m SLA`,
      elapsedMinutes,
    };
  }

  if (elapsedMinutes >= 11) {
    return {
      state: 'warning',
      label: `Approaching 15m SLA`,
      elapsedMinutes,
    };
  }

  return {
    state: 'on_track',
    label: `On track for 15m SLA`,
    elapsedMinutes,
  };
}

export function getNextStatus(current: OrderStatus): OrderStatus | null {
  switch (current) {
    case 'Pending Pickup':
      return 'Picked Up';
    case 'Picked Up':
      return 'Out to Hostel';
    case 'Out to Hostel':
      return 'Delivered';
    case 'Delivered':
      return null;
  }
}

export function getNextStatusActionLabel(current: OrderStatus): string | null {
  switch (current) {
    case 'Pending Pickup':
      return 'Mark Picked Up';
    case 'Picked Up':
      return 'Out to Hostel';
    case 'Out to Hostel':
      return 'Mark Delivered';
    case 'Delivered':
      return null;
  }
}

export function buildWhatsAppReceiptText(order: CampusOrder): string {
  const itemLines = order.items
    .map((item) => `• ${item.name} (${item.unit}) x${item.quantity} — ${formatINR(item.price * item.quantity)}`)
    .join('\n');

  return [
    `*CampusGo Order Confirmed* ✅`,
    `Order ID: *${order.id}*`,
    `Student: ${order.studentName} (${order.studentPhone})`,
    `Drop: ${order.locationName} — ${order.spotDetail}`,
    `Target Window: *15 mins* (by ${formatTargetWindow(order.timestamps.orderedAt)})`,
    ``,
    `*Items:*`,
    itemLines,
    ``,
    `Delivery Fee: ${formatINR(order.deliveryFee)}`,
    `*Total (${order.paymentMethod}): ${formatINR(order.total)}*`,
    `Status: ${order.status}`,
  ].join('\n');
}

import { CheckCircle2, Clock, Coffee, PackageCheck, Sparkles, XCircle } from 'lucide-react';
import type { OrderStatus } from '../data/orderTypes';

interface OrderStatusBadgeProps {
  status: OrderStatus;
}

const STATUS_CONFIG: Record<
  OrderStatus,
  {
    label: string;
    classes: string;
    Icon: typeof Clock;
  }
> = {
  Pending: {
    label: 'Pending Confirmation',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    Icon: Clock,
  },
  Confirmed: {
    label: 'Confirmed',
    classes: 'bg-sky-50 text-sky-800 border-sky-200',
    Icon: CheckCircle2,
  },
  Preparing: {
    label: 'Preparing',
    classes: 'bg-orange-50 text-orange-800 border-orange-200',
    Icon: Coffee,
  },
  Ready: {
    label: 'Ready for Pickup',
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Icon: Sparkles,
  },
  Completed: {
    label: 'Completed',
    classes: 'bg-neutral-100 text-neutral-700 border-neutral-200',
    Icon: PackageCheck,
  },
  Cancelled: {
    label: 'Cancelled',
    classes: 'bg-red-50 text-red-800 border-red-200',
    Icon: XCircle,
  },
};

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.Pending;
  const Icon = cfg.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap shrink-0 ${cfg.classes}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
      <span>{cfg.label}</span>
    </span>
  );
}

import type { OrderStatus, PaymentStatus } from "@/lib/types";

const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; dot: string; classes: string }
> = {
  PENDING: {
    label: "Pending",
    dot: "bg-[#d97706]",
    classes: "bg-[#fffbeb] text-[#92400e] border-[#fde68a]",
  },
  PROCESSING: {
    label: "In Progress",
    dot: "bg-[#3b0a6b]",
    classes: "bg-[#f2ecf9] text-[#3b0a6b] border-[#e2d4f0]",
  },
  COMPLETED: {
    label: "Completed",
    dot: "bg-[#16a34a]",
    classes: "bg-[#ecfdf3] text-[#166534] border-[#bbf7d0]",
  },
  CANCELLED: {
    label: "Cancelled",
    dot: "bg-[#dc2626]",
    classes: "bg-[#fef2f2] text-[#991b1b] border-[#fecaca]",
  },
};

const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; dot: string; classes: string }
> = {
  PENDING: {
    label: "Unpaid",
    dot: "bg-[#d97706]",
    classes: "bg-[#fffbeb] text-[#92400e] border-[#fde68a]",
  },
  PAID: {
    label: "Paid",
    dot: "bg-[#16a34a]",
    classes: "bg-[#ecfdf3] text-[#166534] border-[#bbf7d0]",
  },
  FAILED: {
    label: "Failed",
    dot: "bg-[#dc2626]",
    classes: "bg-[#fef2f2] text-[#991b1b] border-[#fecaca]",
  },
  REFUNDED: {
    label: "Refunded",
    dot: "bg-[#71717f]",
    classes: "bg-[#f4f4f6] text-[#4a4a57] border-[#e5e5ea]",
  },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = ORDER_STATUS_META[status] ?? ORDER_STATUS_META.PENDING;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap ${meta.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${meta.dot}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const meta = PAYMENT_STATUS_META[status] ?? PAYMENT_STATUS_META.PENDING;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap ${meta.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${meta.dot}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

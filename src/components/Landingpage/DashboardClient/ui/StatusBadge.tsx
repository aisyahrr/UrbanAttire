import type { OrderStatus } from "@/types/customer";

const STATUS_META: Record<
  OrderStatus,
  { label: string; className: string; dot: string }
> = {
  unpaid: {
    label: "Belum Bayar",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  packing: {
    label: "Dikemas",
    className: "border-sky-200 bg-sky-50 text-sky-700",
    dot: "bg-sky-500",
  },
  shipped: {
    label: "Dikirim",
    className: "border-brandblue/30 bg-brandblue/10 text-brandblue",
    dot: "bg-brandblue",
  },
  completed: {
    label: "Selesai",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "Dibatalkan",
    className: "border-red-200 bg-red-50 text-red-600",
    dot: "bg-red-500",
  },
  returned: {
    label: "Pengembalian",
    className: "border-violet-200 bg-violet-50 text-violet-700",
    dot: "bg-violet-500",
  },
};

export default function StatusBadge({ status }: { status: OrderStatus }) {
  const meta = STATUS_META[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

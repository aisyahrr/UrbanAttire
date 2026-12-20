import { FaShoppingBag } from "react-icons/fa";
import type { Order, OrderAction } from "@/types/customer";
import { formatDateShort, formatRupiah } from "@/utils/format";
import { getOrderActions } from "@/utils/orderActions";
import StatusBadge from "./StatusBadge";

type Props = {
  order: Order;
  onDetail: (order: Order) => void;
  onAction: (action: OrderAction, order: Order) => void;
};

export default function OrderCard({ order, onDetail, onAction }: Props) {
  const actions = getOrderActions(order.status);
  const totalQty = order.items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:border-brandblue/20 hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 bg-gray-50/70 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brandblue/10 text-brandblue">
            <FaShoppingBag size={13} />
          </span>
          <div>
            <p className="text-sm font-semibold text-gray-900">
              {order.invoice}
            </p>
            <p className="text-xs text-gray-500">
              {formatDateShort(order.createdAt)} · {totalQty} barang
            </p>
          </div>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div>
        {order.items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-4 border-b border-gray-100 px-4 py-4 last:border-b-0 sm:px-5"
          >
            <img
              src={item.image}
              alt={item.name}
              className="h-16 w-16 shrink-0 rounded-xl bg-gray-100 object-cover sm:h-20 sm:w-20"
            />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-semibold text-gray-900">
                {item.name}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Ukuran {item.size} · {item.color}
              </p>
              <p className="mt-0.5 text-xs text-gray-400">x{item.qty}</p>
            </div>
            <p className="whitespace-nowrap text-sm font-bold text-gray-900">
              {formatRupiah(item.price * item.qty)}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <p className="text-xs text-gray-500">Total Pembayaran</p>
          <p className="text-base font-bold text-gray-900">
            {formatRupiah(order.total)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {actions.map((action) => (
            <button
              key={action.action}
              type="button"
              onClick={() => onAction(action.action, order)}
              className={
                action.variant === "primary"
                  ? "rounded-xl bg-brandblue px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-primary"
                  : "rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition hover:border-brandblue/40 hover:text-brandblue"
              }
            >
              {action.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onDetail(order)}
            className="rounded-xl px-3 py-2 text-xs font-semibold text-gray-500 transition hover:bg-gray-50 hover:text-brandblue"
          >
            Detail
          </button>
        </div>
      </div>
    </article>
  );
}

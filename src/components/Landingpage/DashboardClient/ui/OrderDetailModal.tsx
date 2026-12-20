import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FaCheck,
  FaCopy,
  FaMapMarkerAlt,
  FaTruck,
  FaWallet,
} from "react-icons/fa";
import type { Order, OrderAction } from "@/types/customer";
import { formatDateShort, formatRupiah } from "@/utils/format";
import { getOrderActions } from "@/utils/orderActions";
import Modal from "./Modal";
import StatusBadge from "./StatusBadge";

type Props = {
  order: Order | null;
  open: boolean;
  onClose: () => void;
  onAction: (action: OrderAction, order: Order) => void;
};

export default function OrderDetailModal({
  order,
  open,
  onClose,
  onAction,
}: Props) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) setCopied(false);
  }, [open]);

  if (!order) return null;

  const actions = getOrderActions(order.status);

  const handleCopyTracking = async () => {
    if (!order.trackingNumber) return;
    try {
      await navigator.clipboard.writeText(order.trackingNumber);
      setCopied(true);
      toast.success("Nomor resi disalin");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin nomor resi");
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Detail Pesanan"
      size="lg"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-gray-100 bg-gray-50/70 p-4">
          <div>
            <p className="text-sm font-bold text-gray-900">{order.invoice}</p>
            <p className="mt-0.5 text-xs text-gray-500">
              Dibuat {formatDateShort(order.createdAt)}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <StatusBadge status={order.status} />
            <p className="text-sm font-bold text-gray-900">
              {formatRupiah(order.total)}
            </p>
          </div>
        </div>

        <section>
          <h3 className="mb-3 font-poppins text-sm font-bold text-gray-900">
            Pelacakan Pengiriman
          </h3>
          <ol className="relative ml-1.5 space-y-5 border-l border-gray-200 pl-5">
            {order.tracking.map((step) => (
              <li key={step.label} className="relative">
                <span
                  className={`absolute -left-[27px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 ${
                    step.done
                      ? "border-brandblue bg-brandblue"
                      : "border-gray-300 bg-white"
                  }`}
                />
                <p
                  className={`text-sm font-semibold ${
                    step.done ? "text-gray-900" : "text-gray-400"
                  }`}
                >
                  {step.label}
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  {step.description}
                </p>
                {step.timestamp && (
                  <p className="mt-0.5 text-[11px] text-gray-400">
                    {step.timestamp}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </section>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-gray-100 p-4">
            <div className="mb-2 flex items-center gap-2 text-brandblue">
              <FaTruck size={13} />
              <span className="text-xs font-bold uppercase tracking-wide">
                Pengiriman
              </span>
            </div>
            <p className="text-sm font-semibold text-gray-900">
              {order.courier}
            </p>
            {order.trackingNumber ? (
              <div className="mt-1.5 flex items-center gap-2">
                <span className="text-xs text-gray-500">
                  Resi {order.trackingNumber}
                </span>
                <button
                  type="button"
                  onClick={handleCopyTracking}
                  aria-label="Salin nomor resi"
                  className={`flex h-6 w-6 items-center justify-center rounded-md border transition ${
                    copied
                      ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                      : "border-gray-200 text-gray-400 hover:border-brandblue/30 hover:text-brandblue"
                  }`}
                >
                  {copied ? <FaCheck size={10} /> : <FaCopy size={10} />}
                </button>
              </div>
            ) : (
              <p className="mt-1 text-xs text-gray-400">
                Nomor resi belum tersedia
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-gray-100 p-4">
            <div className="mb-2 flex items-center gap-2 text-brandblue">
              <FaWallet size={13} />
              <span className="text-xs font-bold uppercase tracking-wide">
                Pembayaran
              </span>
            </div>
            <p className="text-sm font-semibold text-gray-900">
              {order.paymentMethod}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 p-4">
          <div className="mb-2 flex items-center gap-2 text-brandblue">
            <FaMapMarkerAlt size={13} />
            <span className="text-xs font-bold uppercase tracking-wide">
              Alamat Pengiriman
            </span>
          </div>
          <p className="text-sm font-semibold text-gray-900">
            {order.recipient}
          </p>
          <p className="text-xs text-gray-500">{order.phone}</p>
          <p className="mt-1 text-xs leading-relaxed text-gray-600">
            {order.shippingAddress}
          </p>
        </div>

        <section>
          <h3 className="mb-3 font-poppins text-sm font-bold text-gray-900">
            Produk Dipesan
          </h3>
          <div className="divide-y divide-gray-100 rounded-2xl border border-gray-100">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 p-3">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-14 w-14 shrink-0 rounded-xl bg-gray-100 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-semibold text-gray-900">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Ukuran {item.size} · {item.color} · x{item.qty}
                  </p>
                </div>
                <p className="whitespace-nowrap text-sm font-bold text-gray-900">
                  {formatRupiah(item.price * item.qty)}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-gray-50/60 p-4">
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between text-gray-600">
              <span>Subtotal Produk</span>
              <span>{formatRupiah(order.subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-gray-600">
              <span>Ongkos Kirim</span>
              <span>
                {order.shippingCost === 0
                  ? "Gratis"
                  : formatRupiah(order.shippingCost)}
              </span>
            </div>
            {order.discount > 0 && (
              <div className="flex items-center justify-between text-emerald-600">
                <span>Diskon</span>
                <span>-{formatRupiah(order.discount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-gray-200 pt-2 text-base font-bold text-gray-900">
              <span>Total</span>
              <span>{formatRupiah(order.total)}</span>
            </div>
          </div>
        </section>

        {actions.length > 0 && (
          <div className="flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-4">
            {actions.map((action) => (
              <button
                key={action.action}
                type="button"
                onClick={() => onAction(action.action, order)}
                className={
                  action.variant === "primary"
                    ? "rounded-xl bg-brandblue px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary"
                    : "rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-brandblue/40 hover:text-brandblue"
                }
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}

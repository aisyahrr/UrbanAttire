import { useState } from "react";
import toast from "react-hot-toast";
import { FaCheck, FaPercent, FaTruck, FaWallet } from "react-icons/fa";
import type { Voucher, VoucherType } from "@/types/customer";
import { formatDateShort, formatRupiah } from "@/utils/format";

const TYPE_META: Record<
  VoucherType,
  { label: string; icon: typeof FaTruck }
> = {
  shipping: { label: "Ongkir", icon: FaTruck },
  discount: { label: "Diskon", icon: FaPercent },
  cashback: { label: "Cashback", icon: FaWallet },
};

type Props = {
  voucher: Voucher;
  onUse: (voucher: Voucher) => void;
};

export default function VoucherCard({ voucher, onUse }: Props) {
  const [copied, setCopied] = useState(false);
  const meta = TYPE_META[voucher.type];
  const Icon = meta.icon;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(voucher.code);
      setCopied(true);
      toast.success("Kode voucher disalin");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin kode voucher");
    }
  };

  return (
    <div className="flex overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:border-brandblue/30 hover:shadow-md">
      <div className="flex w-20 shrink-0 flex-col items-center justify-center gap-1.5 border-r border-dashed border-brandblue/30 bg-brandblue/10 px-2 py-4 text-brandblue sm:w-24">
        <Icon size={20} />
        <span className="text-[10px] font-bold uppercase tracking-wide">
          {meta.label}
        </span>
      </div>

      <div className="min-w-0 flex-1 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-bold text-gray-900">{voucher.title}</h3>
          <span className="shrink-0 rounded-lg bg-brandblue/10 px-2 py-1 text-xs font-bold text-brandblue">
            {voucher.amountLabel}
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-gray-500">
          {voucher.description}
        </p>

        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gray-500">
          <span>
            Min. belanja{" "}
            {voucher.minSpend === 0
              ? "tanpa minimum"
              : formatRupiah(voucher.minSpend)}
          </span>
          <span>Berlaku s/d {formatDateShort(voucher.validUntil)}</span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="min-w-[130px] flex-1 rounded-lg border border-dashed border-brandblue/40 bg-brandblue/5 px-3 py-1.5 text-xs font-bold tracking-wide text-brandblue">
            {voucher.code}
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              copied
                ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                : "border-brandblue/30 text-brandblue hover:bg-brandblue/5"
            }`}
          >
            {copied ? <FaCheck size={10} /> : null}
            {copied ? "Tersalin" : "Salin Kode"}
          </button>
          <button
            type="button"
            onClick={() => onUse(voucher)}
            className="rounded-lg bg-brandblue px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-primary"
          >
            Pakai
          </button>
        </div>
      </div>
    </div>
  );
}

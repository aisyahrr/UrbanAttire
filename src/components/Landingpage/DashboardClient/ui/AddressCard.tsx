import { FaMapMarkerAlt } from "react-icons/fa";
import type { Address } from "@/types/customer";

type Props = {
  address: Address;
  onEdit: (address: Address) => void;
  onDelete: (id: string) => void;
  onSetDefault: (id: string) => void;
};

export default function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
}: Props) {
  return (
    <div
      className={`flex flex-col rounded-2xl border bg-white p-5 shadow-sm transition ${
        address.isDefault
          ? "border-brandblue/40"
          : "border-gray-100 hover:border-gray-200 hover:shadow-md"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-bold text-gray-700">
          <FaMapMarkerAlt size={10} className="text-brandblue" />
          {address.label}
        </span>
        {address.isDefault && (
          <span className="rounded-full bg-brandblue/10 px-2.5 py-1 text-[11px] font-bold text-brandblue">
            Alamat Utama
          </span>
        )}
      </div>

      <div className="mt-3 space-y-1">
        <p className="text-sm font-semibold text-gray-900">
          {address.recipient}
        </p>
        <p className="text-xs text-gray-500">{address.phone}</p>
        <p className="text-sm leading-relaxed text-gray-600">
          {address.address}, {address.city} {address.postalCode}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-3 text-xs font-semibold">
        {!address.isDefault && (
          <button
            type="button"
            onClick={() => onSetDefault(address.id)}
            className="text-brandblue transition hover:underline"
          >
            Jadikan Utama
          </button>
        )}
        <button
          type="button"
          onClick={() => onEdit(address)}
          className="text-gray-600 transition hover:text-brandblue"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(address.id)}
          className="ml-auto text-red-500 transition hover:underline"
        >
          Hapus
        </button>
      </div>
    </div>
  );
}

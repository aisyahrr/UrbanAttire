import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import type { Address } from "@/types/customer";
import Modal from "./Modal";

type AddressFormData = Omit<Address, "id">;

type Props = {
  open: boolean;
  onClose: () => void;
  initial: Address | null;
  onSave: (data: AddressFormData, id?: string) => void;
};

const EMPTY_FORM: AddressFormData = {
  label: "",
  recipient: "",
  phone: "",
  address: "",
  city: "",
  postalCode: "",
  isDefault: false,
};

const inputClass =
  "w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-brandblue focus:ring-2 focus:ring-brandblue/20";

const labelClass =
  "mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500";

export default function AddressModal({
  open,
  onClose,
  initial,
  onSave,
}: Props) {
  const [form, setForm] = useState<AddressFormData>(EMPTY_FORM);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setForm({
        label: initial.label,
        recipient: initial.recipient,
        phone: initial.phone,
        address: initial.address,
        city: initial.city,
        postalCode: initial.postalCode,
        isDefault: initial.isDefault,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [open, initial]);

  const handleChange = (field: keyof AddressFormData, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (
      !form.label.trim() ||
      !form.recipient.trim() ||
      !form.phone.trim() ||
      !form.address.trim() ||
      !form.city.trim()
    ) {
      toast.error("Mohon lengkapi semua data alamat");
      return;
    }

    onSave(
      {
        ...form,
        label: form.label.trim(),
        recipient: form.recipient.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        postalCode: form.postalCode.trim(),
      },
      initial?.id
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Edit Alamat" : "Tambah Alamat"}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Label Alamat</label>
            <input
              type="text"
              value={form.label}
              onChange={(e) => handleChange("label", e.target.value)}
              placeholder="Rumah, Kantor, Kos"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Nama Penerima</label>
            <input
              type="text"
              value={form.recipient}
              onChange={(e) => handleChange("recipient", e.target.value)}
              placeholder="Nama lengkap"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Nomor HP</label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => handleChange("phone", e.target.value)}
            placeholder="+62 812-3456-7890"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Alamat Lengkap</label>
          <textarea
            value={form.address}
            onChange={(e) => handleChange("address", e.target.value)}
            rows={3}
            placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan"
            className={`${inputClass} resize-none`}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Kota / Kabupaten</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => handleChange("city", e.target.value)}
              placeholder="Jakarta Selatan"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Kode Pos</label>
            <input
              type="text"
              value={form.postalCode}
              onChange={(e) => handleChange("postalCode", e.target.value)}
              placeholder="12730"
              maxLength={6}
              className={inputClass}
            />
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-gray-100 bg-gray-50/70 px-3.5 py-3">
          <input
            type="checkbox"
            checked={form.isDefault}
            onChange={(e) => handleChange("isDefault", e.target.checked)}
            className="h-4 w-4 accent-brandblue"
          />
          <span className="text-sm text-gray-700">
            Jadikan alamat utama
          </span>
        </label>

        <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Batal
          </button>
          <button
            type="submit"
            className="rounded-xl bg-brandblue px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary"
          >
            Simpan Alamat
          </button>
        </div>
      </form>
    </Modal>
  );
}

import { useState } from "react";
import toast from "react-hot-toast";
import { FaMapMarkerAlt, FaPlus } from "react-icons/fa";
import { initialAddresses } from "@/data/customerDashboard";
import type { Address } from "@/types/customer";
import SectionHeader from "@/components/Landingpage/DashboardClient/ui/SectionHeader";
import EmptyState from "@/components/Landingpage/DashboardClient/ui/EmptyState";
import AddressCard from "@/components/Landingpage/DashboardClient/ui/AddressCard";
import AddressModal from "@/components/Landingpage/DashboardClient/ui/AddressModal";
import Modal from "@/components/Landingpage/DashboardClient/ui/Modal";

type AddressFormData = Omit<Address, "id">;

export default function Addresses() {
  const [addresses, setAddresses] = useState<Address[]>(initialAddresses);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Address | null>(null);

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (address: Address) => {
    setEditing(address);
    setFormOpen(true);
  };

  const handleSave = (data: AddressFormData, id?: string) => {
    if (id) {
      setAddresses((prev) => {
        let next = prev.map((entry) =>
          entry.id === id ? { ...entry, ...data } : entry
        );
        if (data.isDefault) {
          next = next.map((entry) => ({
            ...entry,
            isDefault: entry.id === id,
          }));
        } else if (!next.some((entry) => entry.isDefault)) {
          next = next.map((entry) => ({
            ...entry,
            isDefault: entry.id === id,
          }));
        }
        return next;
      });
      toast.success("Alamat berhasil diperbarui");
    } else {
      setAddresses((prev) => {
        const isFirst = prev.length === 0;
        const makeDefault = data.isDefault || isFirst;
        const updated = makeDefault
          ? prev.map((entry) => ({ ...entry, isDefault: false }))
          : prev;
        return [
          ...updated,
          { id: `addr-${Date.now()}`, ...data, isDefault: makeDefault },
        ];
      });
      toast.success("Alamat berhasil ditambahkan");
    }
    setFormOpen(false);
    setEditing(null);
  };

  const handleSetDefault = (id: string) => {
    setAddresses((prev) =>
      prev.map((entry) => ({ ...entry, isDefault: entry.id === id }))
    );
    toast.success("Alamat utama diperbarui");
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setAddresses((prev) => {
      const next = prev.filter((entry) => entry.id !== deleteTarget.id);
      if (next.length > 0 && !next.some((entry) => entry.isDefault)) {
        return next.map((entry, index) =>
          index === 0 ? { ...entry, isDefault: true } : entry
        );
      }
      return next;
    });
    setDeleteTarget(null);
    toast.success("Alamat berhasil dihapus");
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Alamat Pengiriman"
        description="Kelola alamat pengiriman untuk mempercepat proses checkout."
        action={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex w-fit items-center gap-2 rounded-xl bg-brandblue px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-primary"
          >
            <FaPlus size={10} />
            Tambah Alamat
          </button>
        }
      />

      {addresses.length === 0 ? (
        <EmptyState
          icon={FaMapMarkerAlt}
          title="Belum ada alamat"
          description="Tambahkan alamat pengiriman agar pesanan bisa dikirim ke tempat yang tepat."
          actionLabel="Tambah Alamat"
          onAction={openAdd}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <AddressCard
              key={address.id}
              address={address}
              onEdit={openEdit}
              onDelete={(id) =>
                setDeleteTarget(
                  addresses.find((entry) => entry.id === id) ?? null
                )
              }
              onSetDefault={handleSetDefault}
            />
          ))}
        </div>
      )}

      <AddressModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        initial={editing}
        onSave={handleSave}
      />

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Alamat"
        size="sm"
      >
        <p className="text-sm leading-relaxed text-gray-600">
          Yakin ingin menghapus alamat{" "}
          <span className="font-semibold text-gray-900">
            {deleteTarget?.label}
          </span>
          ? Tindakan ini tidak dapat dibatalkan.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            className="rounded-xl bg-red-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600"
          >
            Hapus
          </button>
        </div>
      </Modal>
    </div>
  );
}

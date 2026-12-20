import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FaTicketAlt } from "react-icons/fa";
import { initialVouchers } from "@/data/customerDashboard";
import type { Voucher } from "@/types/customer";
import SectionHeader from "@/components/Landingpage/DashboardClient/ui/SectionHeader";
import EmptyState from "@/components/Landingpage/DashboardClient/ui/EmptyState";
import VoucherCard from "@/components/Landingpage/DashboardClient/ui/VoucherCard";

export default function Vouchers() {
  const navigate = useNavigate();
  const [vouchers] = useState<Voucher[]>(initialVouchers);

  const handleUse = (voucher: Voucher) => {
    toast.success(`Voucher ${voucher.code} siap dipakai`);
    navigate("/Clotches");
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Voucher & Promo"
        description="Klaim voucher ongkir, diskon, dan cashback sebelum masa berlakunya habis."
        action={
          vouchers.length > 0 ? (
            <span className="w-fit rounded-full bg-brandblue/10 px-3 py-1.5 text-xs font-semibold text-brandblue">
              {vouchers.length} voucher tersedia
            </span>
          ) : undefined
        }
      />

      {vouchers.length === 0 ? (
        <EmptyState
          icon={FaTicketAlt}
          title="Belum ada voucher"
          description="Voucher dan promo terbaru akan muncul di sini."
          actionLabel="Lihat Produk"
          onAction={() => navigate("/Clotches")}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {vouchers.map((voucher) => (
            <VoucherCard
              key={voucher.id}
              voucher={voucher}
              onUse={handleUse}
            />
          ))}
        </div>
      )}
    </div>
  );
}

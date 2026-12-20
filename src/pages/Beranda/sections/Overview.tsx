import type { IconType } from "react-icons";
import {
  FaBoxOpen,
  FaChevronRight,
  FaClock,
  FaEdit,
  FaHeart,
  FaShoppingBag,
  FaStar,
  FaTicketAlt,
  FaTruck,
} from "react-icons/fa";
import type { AccountTab } from "@/types/types";
import useCustomerOrders from "@/hooks/useCustomerOrders";
import {
  customerProfile,
  initialVouchers,
  initialWishlist,
} from "@/data/customerDashboard";
import { formatRupiah } from "@/utils/format";
import SectionHeader from "@/components/Landingpage/DashboardClient/ui/SectionHeader";
import DeliveryProgress from "@/components/Landingpage/DashboardClient/ui/DeliveryProgress";
import StatusBadge from "@/components/Landingpage/DashboardClient/ui/StatusBadge";

type Props = {
  onNavigate: (tab: AccountTab) => void;
};

type StatItem = {
  label: string;
  value: number;
  icon: IconType;
  tint: string;
  tab: AccountTab;
};

export default function Overview({ onNavigate }: Props) {
  const firstName = customerProfile.name.split(" ")[0];
  const { orders } = useCustomerOrders();
  const latestOrder = orders[0] ?? null;

  const activeOrders = orders.filter((order) =>
    ["unpaid", "packing", "shipped"].includes(order.status)
  ).length;
  const unpaidOrders = orders.filter(
    (order) => order.status === "unpaid"
  ).length;

  const stats: StatItem[] = [
    {
      label: "Pesanan Aktif",
      value: activeOrders,
      icon: FaShoppingBag,
      tint: "bg-brandblue/10 text-brandblue",
      tab: "pesanan",
    },
    {
      label: "Menunggu Pembayaran",
      value: unpaidOrders,
      icon: FaClock,
      tint: "bg-amber-50 text-amber-600",
      tab: "pesanan",
    },
    {
      label: "Wishlist",
      value: initialWishlist.length,
      icon: FaHeart,
      tint: "bg-rose-50 text-rose-500",
      tab: "wishlist",
    },
    {
      label: "Voucher Tersedia",
      value: initialVouchers.length,
      icon: FaTicketAlt,
      tint: "bg-emerald-50 text-emerald-600",
      tab: "voucher",
    },
  ];

  const quickActions: {
    label: string;
    description: string;
    icon: IconType;
    tab: AccountTab;
  }[] = [
    {
      label: "Lacak Pesanan",
      description: "Lihat status pengiriman",
      icon: FaTruck,
      tab: "pesanan",
    },
    {
      label: "Lihat Voucher",
      description: "Klaim promo terbaru",
      icon: FaTicketAlt,
      tab: "voucher",
    },
    {
      label: "Edit Profil",
      description: "Perbarui data akun",
      icon: FaEdit,
      tab: "profil",
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title={`Halo, ${firstName}`}
        description="Selamat datang kembali di Urban' Attire. Pantau pesanan dan kelola akun kamu di sini."
        action={
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-brandblue/20 bg-brandblue/10 px-3.5 py-1.5 text-xs font-semibold text-brandblue">
            <FaStar size={11} />
            {customerProfile.level}
          </span>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => onNavigate(stat.tab)}
              className="group rounded-2xl border border-gray-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brandblue/30 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.tint}`}
                >
                  <Icon size={15} />
                </span>
                <FaChevronRight
                  size={10}
                  className="text-gray-300 transition group-hover:text-brandblue"
                />
              </div>
              <p className="mt-4 text-2xl font-bold tracking-tight text-gray-900">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs font-medium text-gray-500">
                {stat.label}
              </p>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="font-poppins text-base font-bold text-gray-900">
            Pesanan Terakhir
          </h3>
          <button
            type="button"
            onClick={() => onNavigate("pesanan")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brandblue transition hover:gap-1.5"
          >
            Lihat Semua
            <FaChevronRight size={9} />
          </button>
        </div>

        {latestOrder ? (
          <>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <img
                  src={latestOrder.items[0].image}
                  alt={latestOrder.items[0].name}
                  className="h-16 w-16 shrink-0 rounded-xl bg-gray-100 object-cover sm:h-20 sm:w-20"
                />
                <div className="min-w-0">
                  <p className="line-clamp-1 text-sm font-semibold text-gray-900">
                    {latestOrder.items[0].name}
                    {latestOrder.items.length > 1
                      ? ` +${latestOrder.items.length - 1} produk lain`
                      : ""}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {latestOrder.invoice}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <StatusBadge status={latestOrder.status} />
                    <span className="text-sm font-bold text-gray-900">
                      {formatRupiah(latestOrder.total)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate("pesanan")}
                className="w-fit rounded-xl bg-brandblue px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-primary"
              >
                Lacak Pesanan
              </button>
            </div>

            <div className="mt-5 border-t border-gray-100 pt-4">
              <DeliveryProgress steps={latestOrder.tracking} />
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-gray-200 px-6 py-10 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brandblue/10 text-brandblue">
              <FaBoxOpen size={18} />
            </span>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Belum ada pesanan
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Pesanan yang kamu buat akan muncul di sini.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("pesanan")}
              className="rounded-xl bg-brandblue px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-primary"
            >
              Lihat Pesanan
            </button>
          </div>
        )}
      </div>

      <div>
        <h3 className="font-poppins text-base font-bold text-gray-900">
          Aksi Cepat
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                type="button"
                onClick={() => onNavigate(action.tab)}
                className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brandblue/30 hover:bg-brandblue/5 hover:shadow-md"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brandblue/10 text-brandblue">
                  <Icon size={14} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-gray-900">
                    {action.label}
                  </span>
                  <span className="block text-xs text-gray-500">
                    {action.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

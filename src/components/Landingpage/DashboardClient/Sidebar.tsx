import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FaHeart,
  FaMapMarkerAlt,
  FaSignOutAlt,
  FaShoppingBag,
  FaThLarge,
  FaTicketAlt,
  FaUserShield,
} from "react-icons/fa";
import type { IconType } from "react-icons";
import type { AccountTab } from "@/types/types";
import { supabase } from "@/libs/supabase";
import useCustomerOrders from "@/hooks/useCustomerOrders";
import {
  customerProfile,
  initialVouchers,
  initialWishlist,
} from "@/data/customerDashboard";
import { getInitials } from "@/utils/format";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

type MenuItem = {
  id: AccountTab;
  name: string;
  icon: IconType;
  badge?: number;
};

const MENU_GROUPS: { title: string; items: MenuItem[] }[] = [
  {
    title: "Akun",
    items: [
      { id: "ringkasan", name: "Ringkasan Akun", icon: FaThLarge },
      {
        id: "pesanan",
        name: "Pesanan Saya",
        icon: FaShoppingBag,
      },
      {
        id: "wishlist",
        name: "Wishlist",
        icon: FaHeart,
        badge: initialWishlist.length,
      },
    ],
  },
  {
    title: "Belanja",
    items: [
      {
        id: "voucher",
        name: "Voucher & Promo",
        icon: FaTicketAlt,
        badge: initialVouchers.length,
      },
      { id: "alamat", name: "Alamat Pengiriman", icon: FaMapMarkerAlt },
      { id: "profil", name: "Profil & Keamanan", icon: FaUserShield },
    ],
  },
];

export default function Sidebar({ open, onClose }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { orders } = useCustomerOrders();
  const activeOrders = orders.filter((order) =>
    ["unpaid", "packing", "shipped"].includes(order.status)
  ).length;
  const currentTab =
    (new URLSearchParams(location.search).get("tab") as AccountTab) ||
    "ringkasan";

  const handleNavigate = (tab: AccountTab) => {
    navigate(tab === "ringkasan" ? "/Beranda" : `/Beranda?tab=${tab}`);
    onClose();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Kamu telah keluar");
    onClose();
    navigate("/");
  };

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
        />
      )}

      <aside
        className={`
          fixed right-0 top-0 z-50 flex h-screen w-72 max-w-[85vw] shrink-0 flex-col
          overflow-y-auto rounded-l-2xl border border-gray-100 bg-white p-4 shadow-lg
          transition-transform duration-300
          md:sticky md:top-6 md:right-auto md:h-fit md:max-w-none md:translate-x-0
          md:rounded-2xl md:overflow-visible md:shadow-sm
          ${open ? "translate-x-0" : "translate-x-full"}
        `}
      >
        <div className="mb-4 flex items-center justify-between md:hidden">
          <h3 className="font-poppins text-base font-bold text-gray-900">
            Menu Akun
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100"
          >
            ✕
          </button>
        </div>

        <div className="mb-5 flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50/70 p-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brandblue/10 text-sm font-bold text-brandblue">
            {getInitials(customerProfile.name)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900">
              {customerProfile.name}
            </p>
            <p className="truncate text-[11px] font-medium text-gray-500">
              {customerProfile.level}
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-5">
          {MENU_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                {group.title}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = currentTab === item.id;
                  const badge =
                    item.id === "pesanan" ? activeOrders : item.badge;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleNavigate(item.id)}
                        aria-current={active ? "page" : undefined}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                          active
                            ? "bg-brandblue/10 font-semibold text-brandblue"
                            : "font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                        }`}
                      >
                        <Icon
                          size={14}
                          className={
                            active ? "text-brandblue" : "text-gray-400"
                          }
                        />
                        <span className="flex-1 text-left">{item.name}</span>
                        {typeof badge === "number" && badge > 0 && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              active
                                ? "bg-brandblue text-white"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {badge}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mt-5 border-t border-gray-100 pt-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-500 transition hover:bg-red-50"
          >
            <FaSignOutAlt size={14} />
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
}

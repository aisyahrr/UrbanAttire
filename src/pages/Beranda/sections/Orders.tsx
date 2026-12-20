import { useState } from "react";
import toast from "react-hot-toast";
import { FaBoxOpen, FaSearch, FaTimes } from "react-icons/fa";
import { useCart } from "@/context/CartContext";
import { supabase } from "@/libs/supabase";
import useCustomerOrders from "@/hooks/useCustomerOrders";
import { ORDER_FILTERS } from "@/data/customerDashboard";
import type { Order, OrderAction, OrderStatus } from "@/types/customer";
import SectionHeader from "@/components/Landingpage/DashboardClient/ui/SectionHeader";
import EmptyState from "@/components/Landingpage/DashboardClient/ui/EmptyState";
import OrderCard from "@/components/Landingpage/DashboardClient/ui/OrderCard";
import OrderDetailModal from "@/components/Landingpage/DashboardClient/ui/OrderDetailModal";

type FilterKey = "all" | OrderStatus;

export default function Orders() {
  const { addToCart } = useCart();
  const { orders, setOrders, loading, isReal } = useCustomerOrders();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [search, setSearch] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const selectedOrder =
    orders.find((order) => order.id === selectedOrderId) ?? null;

  const countFor = (key: FilterKey) =>
    key === "all"
      ? orders.length
      : orders.filter((order) => order.status === key).length;

  const query = search.trim().toLowerCase();
  const filteredOrders = orders.filter((order) => {
    const matchStatus = filter === "all" || order.status === filter;
    const matchSearch =
      !query ||
      order.invoice.toLowerCase().includes(query) ||
      order.items.some((item) => item.name.toLowerCase().includes(query));
    return matchStatus && matchSearch;
  });

  const handleAction = async (action: OrderAction, order: Order) => {
    switch (action) {
      case "pay": {
        const nextPaymentMethod =
          order.paymentMethod === "Belum dipilih"
            ? "BCA Virtual Account"
            : order.paymentMethod;
        setOrders((prev) =>
          prev.map((item) => {
            if (item.id !== order.id) return item;
            return {
              ...item,
              status: "packing",
              paymentMethod: nextPaymentMethod,
              tracking: item.tracking.map((step, index) =>
                index <= 2
                  ? {
                      ...step,
                      done: true,
                      timestamp: step.timestamp ?? "20 Des 2026, 09:30",
                    }
                  : step
              ),
            };
          })
        );
        if (isReal) {
          await supabase
            .from("orders")
            .update({ status: "packing", payment_method: nextPaymentMethod })
            .eq("id", order.id);
        }
        toast.success("Pembayaran berhasil dikonfirmasi");
        break;
      }
      case "track":
        setSelectedOrderId(order.id);
        break;
      case "review":
        toast.success("Terima kasih! Ulasan kamu berhasil dikirim");
        break;
      case "rebuy": {
        order.items.forEach((item) => {
          addToCart({
            productId: item.productId,
            variantId: item.variantId,
            name: item.name,
            image: item.image,
            price: item.price,
            stock: 20,
            attributes: { size: item.size, color: item.color },
            qty: item.qty,
            selected: true,
          });
        });
        toast.success("Produk ditambahkan ke keranjang");
        break;
      }
      case "return":
        toast("Pengajuan pengembalian sedang ditinjau");
        break;
    }
  };

  const resetFilter = () => {
    setFilter("all");
    setSearch("");
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Pesanan Saya"
        description="Pantau status pesanan dan riwayat belanja kamu."
      />

      <div className="space-y-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="relative">
          <FaSearch
            size={13}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor pesanan atau nama produk..."
            className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-10 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-brandblue focus:ring-2 focus:ring-brandblue/20"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Hapus pencarian"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-600"
            >
              <FaTimes size={12} />
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {ORDER_FILTERS.map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                aria-pressed={active}
                className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-brandblue bg-brandblue text-white shadow-sm"
                    : "border-gray-200 bg-white text-gray-600 hover:border-brandblue/40 hover:text-brandblue"
                }`}
              >
                {item.label}
                <span
                  className={`ml-1.5 text-[10px] ${
                    active ? "text-white/80" : "text-gray-400"
                  }`}
                >
                  {countFor(item.key)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center text-sm font-medium text-gray-500 shadow-sm">
          Memuat pesanan...
        </div>
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          icon={FaBoxOpen}
          title="Pesanan tidak ditemukan"
          description={
            query
              ? `Tidak ada pesanan yang cocok dengan "${search}". Coba kata kunci lain.`
              : "Belum ada pesanan dengan status ini."
          }
          actionLabel="Reset Filter"
          onAction={resetFilter}
        />
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onDetail={(item) => setSelectedOrderId(item.id)}
              onAction={handleAction}
            />
          ))}
        </div>
      )}

      <OrderDetailModal
        order={selectedOrder}
        open={!!selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
        onAction={handleAction}
      />
    </div>
  );
}

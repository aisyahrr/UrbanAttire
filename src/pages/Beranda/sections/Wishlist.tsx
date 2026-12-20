import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FaHeart } from "react-icons/fa";
import { useCart } from "@/context/CartContext";
import { initialWishlist } from "@/data/customerDashboard";
import type { WishlistItem } from "@/types/customer";
import SectionHeader from "@/components/Landingpage/DashboardClient/ui/SectionHeader";
import EmptyState from "@/components/Landingpage/DashboardClient/ui/EmptyState";
import WishlistCard from "@/components/Landingpage/DashboardClient/ui/WishlistCard";

export default function Wishlist() {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [items, setItems] = useState<WishlistItem[]>(initialWishlist);

  const handleMoveToCart = (item: WishlistItem) => {
    addToCart({
      productId: item.id,
      variantId: `${item.id}-${item.size}-${item.color}`,
      name: item.name,
      image: item.image,
      price: item.price,
      stock: item.stock,
      attributes: { size: item.size, color: item.color },
      qty: 1,
      selected: true,
    });
    setItems((prev) => prev.filter((entry) => entry.id !== item.id));
    toast.success(`${item.name} dipindahkan ke keranjang`);
  };

  const handleRemove = (id: string) => {
    setItems((prev) => prev.filter((entry) => entry.id !== id));
    toast.success("Produk dihapus dari wishlist");
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Wishlist"
        description="Produk favorit yang kamu simpan. Pindahkan ke keranjang saat siap checkout."
        action={
          items.length > 0 ? (
            <span className="w-fit rounded-full bg-brandblue/10 px-3 py-1.5 text-xs font-semibold text-brandblue">
              {items.length} produk tersimpan
            </span>
          ) : undefined
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={FaHeart}
          title="Wishlist masih kosong"
          description="Simpan produk favoritmu agar mudah ditemukan dan dibeli nanti."
          actionLabel="Jelajahi Produk"
          onAction={() => navigate("/Clotches")}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <WishlistCard
              key={item.id}
              item={item}
              onMoveToCart={handleMoveToCart}
              onRemove={handleRemove}
            />
          ))}
        </div>
      )}
    </div>
  );
}

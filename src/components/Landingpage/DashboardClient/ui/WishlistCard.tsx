import { FaShoppingBag, FaStar, FaTrash } from "react-icons/fa";
import type { WishlistItem } from "@/types/customer";
import { formatRupiah } from "@/utils/format";

type Props = {
  item: WishlistItem;
  onMoveToCart: (item: WishlistItem) => void;
  onRemove: (id: string) => void;
};

export default function WishlistCard({
  item,
  onMoveToCart,
  onRemove,
}: Props) {
  const outOfStock = item.stock === 0;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative">
        <img
          src={item.image}
          alt={item.name}
          className="h-36 w-full bg-gray-200 object-cover sm:h-40"
        />
        {item.discount && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white">
            -{item.discount}%
          </span>
        )}
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          aria-label={`Hapus ${item.name} dari wishlist`}
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-gray-500 shadow-sm backdrop-blur transition hover:bg-white hover:text-red-500"
        >
          <FaTrash size={12} />
        </button>
        {outOfStock && (
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-gray-900/80 px-2.5 py-1 text-[11px] font-semibold text-white">
            Stok habis
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
          {item.category}
        </span>
        <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold text-gray-800">
          {item.name}
        </h3>

        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-base font-bold text-gray-900">
            {formatRupiah(item.price)}
          </span>
          {item.oldPrice && (
            <span className="text-xs text-gray-400 line-through">
              {formatRupiah(item.oldPrice)}
            </span>
          )}
        </div>

        {(item.rating || item.sold) && (
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <FaStar size={11} className="text-amber-400" />
            {item.rating && (
              <span className="font-semibold text-gray-700">
                {item.rating}
              </span>
            )}
            {item.sold && <span>| {item.sold}+ terjual</span>}
          </div>
        )}

        <p
          className={`text-xs font-medium ${
            outOfStock ? "text-red-500" : "text-emerald-600"
          }`}
        >
          {outOfStock ? "Stok habis" : `Stok tersedia · ${item.stock}`}
        </p>

        <div className="mt-auto pt-1">
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onMoveToCart(item)}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
              outOfStock
                ? "cursor-not-allowed bg-gray-100 text-gray-400"
                : "bg-brandblue text-white shadow-sm hover:bg-primary"
            }`}
          >
            <FaShoppingBag size={11} />
            Pindah ke Keranjang
          </button>
        </div>
      </div>
    </div>
  );
}

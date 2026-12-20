import { useCart } from "@/context/CartContext";
import { useNavigate } from "react-router-dom";

const Cart = () => {
    const navigate = useNavigate();
    const {
        cart,
        updateQty,
        removeFromCart,
        toggleSelect,
    } = useCart();

    const selectedItems = cart.filter((item) => item.selected);

    const subtotal = selectedItems.reduce(
        (sum, item) => sum + item.price * item.qty,
        0
    );

    const shipping = subtotal > 0 ? 7000 : 0;
    const total = subtotal + shipping;

    return (
        <div className="mx-auto w-full max-w-6xl px-4 py-6 pb-16 md:px-6 md:pb-12">
            <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold text-primary sm:text-2xl">
                        Keranjang Belanja
                    </h1>
                    <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                        {selectedItems.length} dari {cart.length} produk dipilih
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => navigate("/")}
                    className="text-xs font-medium text-brandblue hover:underline sm:text-sm"
                >
                    Lanjut Belanja
                </button>
            </div>

            {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-4 py-16 text-center">
                    <h2 className="text-base font-semibold text-gray-800 sm:text-lg">
                        Keranjang masih kosong
                    </h2>
                    <p className="mt-2 max-w-sm text-sm text-gray-500">
                        Yuk pilih produk favoritmu dan tambahkan ke keranjang.
                    </p>
                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        className="mt-5 rounded-lg bg-brandblue px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-secondary"
                    >
                        Mulai Belanja
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
                    {/* Cart Items */}
                    <div className="space-y-3 lg:col-span-2">
                        {cart.map((item) => (
                            <div
                                key={item.variantId}
                                className="flex gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm sm:gap-4 sm:p-4"
                            >
                                <input
                                    type="checkbox"
                                    checked={item.selected}
                                    onChange={() => toggleSelect(item.variantId)}
                                    className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-brandblue"
                                    aria-label={`Pilih ${item.name}`}
                                />
                                <img
                                    src={item.image}
                                    alt={item.name}
                                    className="h-20 w-20 shrink-0 rounded-lg object-cover sm:h-24 sm:w-24"
                                />

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                                        <div className="min-w-0 flex-1">
                                            <h2 className="line-clamp-2 text-sm font-medium sm:text-base">
                                                {item.name}
                                            </h2>
                                            <p className="mt-0.5 text-xs text-gray-500">
                                                {item.attributes.size} · {item.attributes.color}
                                            </p>
                                            <p className="mt-1 text-sm font-semibold sm:text-base">
                                                Rp {item.price.toLocaleString("id-ID")}
                                            </p>
                                        </div>

                                        <div className="flex shrink-0 items-center rounded-lg border border-gray-300">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    updateQty(item.variantId, item.qty - 1)
                                                }
                                                className="flex h-8 w-8 items-center justify-center text-base font-bold text-brandblue transition hover:bg-gray-50"
                                                aria-label="Kurangi jumlah"
                                            >
                                                -
                                            </button>
                                            <span className="w-8 text-center text-sm">
                                                {item.qty}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    updateQty(item.variantId, item.qty + 1)
                                                }
                                                className="flex h-8 w-8 items-center justify-center text-base font-bold text-brandblue transition hover:bg-gray-50"
                                                aria-label="Tambah jumlah"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    <div className="mt-2 flex justify-end">
                                        <button
                                            type="button"
                                            onClick={() => removeFromCart(item.variantId)}
                                            className="text-xs font-medium text-red-500 hover:underline"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Summary */}
                    <aside className="lg:sticky lg:top-6">
                        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
                            <h2 className="mb-4 text-base font-semibold sm:text-lg">
                                Ringkasan Pesanan
                            </h2>

                            <div className="space-y-2.5 text-sm">
                                <div className="flex justify-between gap-3">
                                    <span className="text-gray-600">Subtotal</span>
                                    <span>Rp {subtotal.toLocaleString("id-ID")}</span>
                                </div>
                                <div className="flex justify-between gap-3">
                                    <span className="text-gray-600">Ongkir</span>
                                    <span>Rp {shipping.toLocaleString("id-ID")}</span>
                                </div>
                                <div className="border-t border-gray-200 pt-2.5">
                                    <div className="flex justify-between gap-3 font-semibold">
                                        <span>Total</span>
                                        <span>Rp {total.toLocaleString("id-ID")}</span>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="button"
                                disabled={selectedItems.length === 0}
                                onClick={() => navigate("/checkout")}
                                className="mt-5 w-full rounded-lg bg-black py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
                            >
                                Lanjut ke Checkout
                            </button>
                            <p className="mt-2 text-center text-xs text-gray-500">
                                Pilih minimal satu produk untuk checkout.
                            </p>
                        </div>
                    </aside>
                </div>
            )}
        </div>
    );
};

export default Cart;

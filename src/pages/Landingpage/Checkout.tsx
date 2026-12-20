import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/libs/supabase";
import { addGuestOrderId } from "@/utils/orderStorage";
import toast from "react-hot-toast";
import { FaLock, FaArrowLeft, FaShieldAlt, FaTruck, FaUndo } from "react-icons/fa";

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, clearCart } = useCart();
  const selectedItems = cart.filter((i) => i.selected);
  const checkoutItems = selectedItems.length > 0 ? selectedItems : cart;

  const subtotal = checkoutItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = subtotal > 0 ? 15000 : 0;
  const discount = subtotal > 500000 ? 50000 : 0;
  const total = subtotal + shipping - discount;

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Form State
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [zip, setZip] = useState("");
  const [country, setCountry] = useState("Indonesia");
  const [paymentMethod, setPaymentMethod] = useState("qris");
  const [loading, setLoading] = useState(false);

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      if (!email || !fullName || !address1 || !city) {
        toast.error("Mohon lengkapi data pengiriman utama");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else {
      handleFinalSubmit();
    }
  };

  const handleFinalSubmit = async () => {
    if (checkoutItems.length === 0) {
      toast.error("Keranjang kamu masih kosong");
      return;
    }

    setLoading(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      const userId = auth?.user?.id || null;
      const now = new Date();
      const invoice = `INV/${now.getFullYear()}/${String(
        now.getMonth() + 1
      ).padStart(2, "0")}/${Math.floor(1000 + Math.random() * 9000)}`;

      const orderData = {
        user_id: userId,
        customer_name: fullName,
        phone: email,
        address: `${address1}, ${address2}, ${city}, ${province} ${zip}, ${country}`,
        payment_method: paymentMethod.toUpperCase(),
        subtotal,
        shipping,
        discount,
        total,
        status: "packing",
        invoice,
        courier: "Belum ditentukan",
      };

      const { data: createdOrder, error: orderError } = await supabase
        .from("orders")
        .insert(orderData);

      if (orderError || !createdOrder?.id) {
        throw new Error(orderError?.message || "Gagal menyimpan pesanan");
      }

      const orderItems = checkoutItems.map((item) => ({
        order_id: createdOrder.id,
        product_id: item.productId,
        variant_id: item.variantId,
        name: item.name,
        image: item.image,
        qty: item.qty,
        price: item.price,
        size: item.attributes?.size ?? "-",
        color: item.attributes?.color ?? "-",
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) {
        console.error("Gagal menyimpan item pesanan:", itemsError.message);
      }

      if (!userId) addGuestOrderId(createdOrder.id);

      clearCart();
      toast.success("Pesanan berhasil dibuat!");
      navigate("/Beranda?tab=pesanan");
    } catch (err) {
      console.error(err);
      toast.error("Terjadi kesalahan saat memproses pesanan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 text-gray-800 font-sans">
      {/* Top Header */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 border-b border-gray-100 bg-white px-4 py-4 sm:px-6 sm:py-6">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1.5 text-xs font-semibold text-cyan-600 hover:underline sm:gap-2 sm:text-sm"
        >
          <FaArrowLeft /> Back to Shopping
        </button>
        <h1 className="font-pacifico text-xl text-cyan-600 sm:text-2xl">Urban' Attire</h1>
        <div className="hidden items-center gap-2 text-xs font-medium text-gray-500 sm:flex">
          <FaLock className="text-gray-400" /> Secure Checkout
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Checkout</h1>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
          {/* LEFT COLUMN: FORM & STEPS */}
          <div className="min-w-0 space-y-6 sm:space-y-8 lg:col-span-7">
            {/* Stepper Header */}
            <div className="flex items-center justify-between gap-1 rounded-2xl border border-gray-100 bg-white p-3 text-[11px] font-medium shadow-sm sm:p-5 sm:text-sm">
              <div className={`flex min-w-0 items-center gap-1.5 sm:gap-2 ${step >= 1 ? "text-cyan-600 font-bold" : "text-gray-400"}`}>
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] text-white sm:h-6 sm:w-6 sm:text-xs ${step >= 1 ? "bg-cyan-500" : "bg-gray-300"}`}>1</span>
                Shipping
              </div>
              <div className="h-[1px] w-4 shrink-0 bg-gray-200 sm:w-8 md:w-12" />
              <div className={`flex min-w-0 items-center gap-1.5 sm:gap-2 ${step >= 2 ? "text-cyan-600 font-bold" : "text-gray-400"}`}>
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] text-white sm:h-6 sm:w-6 sm:text-xs ${step >= 2 ? "bg-cyan-500" : "bg-gray-300"}`}>2</span>
                Payment
              </div>
              <div className="h-[1px] w-4 shrink-0 bg-gray-200 sm:w-8 md:w-12" />
              <div className={`flex min-w-0 items-center gap-1.5 sm:gap-2 ${step >= 3 ? "text-cyan-600 font-bold" : "text-gray-400"}`}>
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] text-white sm:h-6 sm:w-6 sm:text-xs ${step >= 3 ? "bg-cyan-500" : "bg-gray-300"}`}>3</span>
                Review
              </div>
            </div>

            <form onSubmit={handleNextStep} className="space-y-6">
              {step === 1 && (
                <div className="space-y-5 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:space-y-6 sm:p-6 md:p-8">
                  <div>
                    <h2 className="mb-4 text-base font-bold sm:text-lg">Contact Information</h2>
                    <input
                      type="email"
                      required
                      placeholder="youremail@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-cyan-400 focus:outline-none bg-gray-50/50"
                    />
                  </div>

                  <div className="space-y-4">
                    <h2 className="text-base font-bold sm:text-lg">Shipping Address</h2>
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-cyan-400 focus:outline-none bg-gray-50/50"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Address Line 1 (House number and street name)"
                      value={address1}
                      onChange={(e) => setAddress1(e.target.value)}
                      className="w-full border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-cyan-400 focus:outline-none bg-gray-50/50"
                    />
                    <input
                      type="text"
                      placeholder="Address Line 2 (Apartment, suite, etc.)"
                      value={address2}
                      onChange={(e) => setAddress2(e.target.value)}
                      className="w-full border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-cyan-400 focus:outline-none bg-gray-50/50"
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                      <input
                        type="text"
                        required
                        placeholder="City"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full min-w-0 rounded-xl border-gray-200 bg-gray-50/50 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                      />
                      <input
                        type="text"
                        placeholder="State / Province"
                        value={province}
                        onChange={(e) => setProvince(e.target.value)}
                        className="w-full min-w-0 rounded-xl border-gray-200 bg-gray-50/50 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                      <input
                        type="text"
                        placeholder="ZIP / Postal Code"
                        value={zip}
                        onChange={(e) => setZip(e.target.value)}
                        className="w-full min-w-0 rounded-xl border-gray-200 bg-gray-50/50 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                      />
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full min-w-0 rounded-xl border-gray-200 bg-gray-50/50 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                      >
                        <option value="Indonesia">Indonesia</option>
                        <option value="Malaysia">Malaysia</option>
                        <option value="Singapore">Singapore</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:space-y-6 sm:p-6 md:p-8">
                  <h2 className="text-base font-bold sm:text-lg">Select Payment Method</h2>
                  <div className="space-y-3">
                    {[
                      { id: "qris", title: "QRIS / E-Wallet", desc: "Bayar via GoPay, OVO, Dana" },
                      { id: "bca", title: "Virtual Account BCA", desc: "Otomatis terverifikasi" },
                      { id: "cod", title: "Cash on Delivery (COD)", desc: "Bayar saat pesanan tiba" },
                    ].map((m) => (
                      <label key={m.id} className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 sm:p-4 ${paymentMethod === m.id ? 'border-cyan-500 bg-cyan-50/30' : 'border-gray-200'}`}>
                        <div className="flex min-w-0 items-center gap-3">
                          <input type="radio" name="payment" checked={paymentMethod === m.id} onChange={() => setPaymentMethod(m.id)} className="shrink-0 text-cyan-600" />
                          <div className="min-w-0">
                            <p className="text-sm font-bold">{m.title}</p>
                            <p className="text-xs text-gray-500">{m.desc}</p>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:space-y-6 sm:p-6 md:p-8">
                  <h2 className="text-base font-bold sm:text-lg">Review Your Order</h2>
                  <div className="space-y-2 break-words rounded-xl bg-gray-50 p-3 text-xs text-gray-600 sm:p-4 sm:text-sm">
                    <p><strong className="text-gray-900">Penerima:</strong> {fullName} ({email})</p>
                    <p><strong className="text-gray-900">Alamat:</strong> {address1}, {city}, {country}</p>
                    <p><strong className="text-gray-900">Metode Pembayaran:</strong> {paymentMethod.toUpperCase()}</p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-600 disabled:opacity-60 sm:rounded-2xl sm:py-4 sm:text-base"
              >
                {loading ? "Processing..." : step === 3 ? "Place Order" : "Continue to Payment"} →
              </button>
            </form>
          </div>

          {/* RIGHT COLUMN: ORDER SUMMARY */}
          <div className="min-w-0 lg:col-span-5">
            <div className="space-y-5 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:space-y-6 sm:p-6 lg:sticky lg:top-6">
              <h2 className="text-base font-bold sm:text-lg">Order Summary</h2>

              <div className="max-h-60 space-y-4 overflow-y-auto pr-1 sm:max-h-72 sm:pr-2">
                {checkoutItems.map((item) => (
                  <div key={item.variantId} className="flex items-center gap-3 border-b border-gray-100 pb-4 sm:gap-4">
                    <img src={item.image || "/placeholder.png"} alt={item.name} className="h-14 w-14 shrink-0 rounded-xl border border-gray-100 object-cover sm:h-16 sm:w-16" />
                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 text-sm font-semibold">{item.name}</h3>
                      <p className="text-xs text-gray-500">{item.attributes.size} / {item.attributes.color}</p>
                      <p className="text-xs text-gray-500">Qty: {item.qty}</p>
                    </div>
                    <span className="shrink-0 text-xs font-bold sm:text-sm">Rp {(item.price * item.qty).toLocaleString("id-ID")}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-3 text-sm border-t border-gray-100 pt-4">
                <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>Rp {subtotal.toLocaleString("id-ID")}</span></div>
                <div className="flex justify-between text-gray-600"><span>Shipping</span><span>Rp {shipping.toLocaleString("id-ID")}</span></div>
                {discount > 0 && <div className="flex justify-between text-cyan-600 font-medium"><span>Discount</span><span>-Rp {discount.toLocaleString("id-ID")}</span></div>}
              </div>

              <div className="flex justify-between gap-3 border-t border-gray-100 pt-4 text-lg font-bold text-gray-900 sm:text-xl">
                <span>Total</span>
                <span className="text-right text-cyan-600">Rp {total.toLocaleString("id-ID")}</span>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-1.5 border-t border-gray-100 pt-5 text-center text-[10px] text-gray-500 sm:gap-2 sm:pt-6 sm:text-xs">
                <div className="flex flex-col items-center gap-1"><FaShieldAlt className="text-cyan-500 text-lg" /><span>Secure Checkout</span></div>
                <div className="flex flex-col items-center gap-1"><FaTruck className="text-cyan-500 text-lg" /><span>Fast Shipping</span></div>
                <div className="flex flex-col items-center gap-1"><FaUndo className="text-cyan-500 text-lg" /><span>Easy Returns</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

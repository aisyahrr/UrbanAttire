import { useEffect, useState } from "react";
import { supabase } from "@/libs/supabase";
import { initialOrders } from "@/data/customerDashboard";
import { productall } from "@/assets/image/index";
import type {
  Order,
  OrderItem,
  OrderStatus,
  TrackingStep,
} from "@/types/customer";
import { formatDateTimeID } from "@/utils/format";
import { getGuestOrderIds } from "@/utils/orderStorage";

type Row = Record<string, unknown>;

const str = (value: unknown, fallback = "") =>
  value === null || value === undefined ? fallback : String(value);

const num = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const toIsoString = (value: unknown) => {
  const raw = str(value);
  if (!raw) return new Date().toISOString();
  if (raw.includes("T")) return raw;
  return `${raw.replace(" ", "T")}Z`;
};

const mapStatus = (raw: unknown): OrderStatus => {
  const status = str(raw).toLowerCase();
  if (["unpaid", "pending", "belum bayar"].includes(status)) return "unpaid";
  if (["packing", "packed", "processing", "diproses", "dikemas"].includes(status))
    return "packing";
  if (["shipped", "shipping", "dikirim", "on_delivery"].includes(status))
    return "shipped";
  if (["completed", "selesai", "delivered"].includes(status)) return "completed";
  if (["cancelled", "canceled", "dibatalkan"].includes(status))
    return "cancelled";
  if (["returned", "refund", "pengembalian"].includes(status)) return "returned";
  return "packing";
};

const buildTracking = (status: OrderStatus, createdAt: string): TrackingStep[] => {
  const steps: TrackingStep[] = [
    {
      label: "Pesanan Dibuat",
      description: "Pesanan berhasil dibuat",
      timestamp: formatDateTimeID(createdAt),
      done: true,
    },
    {
      label: "Pembayaran Dikonfirmasi",
      description: "Pembayaran berhasil diverifikasi",
      done: false,
    },
    {
      label: "Pesanan Dikemas",
      description: "Pesanan sedang disiapkan oleh penjual",
      done: false,
    },
    {
      label: "Pesanan Dikirim",
      description: "Paket sedang dalam perjalanan",
      done: false,
    },
    {
      label: "Pesanan Tiba",
      description: "Paket diterima di alamat tujuan",
      done: false,
    },
  ];

  if (status === "unpaid") return steps;

  if (status === "cancelled") {
    return [
      { ...steps[0], description: "Pesanan dibuat" },
      {
        label: "Pembayaran Dikonfirmasi",
        description: "Pembayaran tidak selesai",
        done: false,
      },
      {
        label: "Pesanan Dibatalkan",
        description: "Pesanan dibatalkan",
        done: true,
      },
    ];
  }

  const setDone = (index: number) => {
    steps[index] = { ...steps[index], done: true };
  };

  setDone(1);
  setDone(2);
  if (status === "packing") return steps;

  setDone(3);
  if (status === "shipped") return steps;

  setDone(4);
  if (status === "returned") {
    steps.push({
      label: "Pengembalian Diproses",
      description: "Permintaan pengembalian sedang ditinjau",
      done: true,
    });
  }
  return steps;
};

const mapOrderRow = (row: Row, itemRows: Row[]): Order => {
  const id = str(row.id);
  const createdAt = toIsoString(row.created_at);
  const createdDate = new Date(createdAt);
  const status = mapStatus(row.status);

  const fallbackInvoice = `INV/${createdDate.getFullYear()}/${String(
    createdDate.getMonth() + 1
  ).padStart(2, "0")}/${id.slice(0, 4).toUpperCase()}`;

  const items: OrderItem[] = itemRows.map((item, index) => ({
    id: str(item.id, `${id}-item-${index}`),
    productId: str(item.product_id),
    variantId: str(item.variant_id),
    name: str(item.name, "Produk Urban' Attire"),
    image: str(item.image, productall.blackTshirt),
    size: str(item.size, "-"),
    color: str(item.color, "-"),
    qty: num(item.qty, 1),
    price: num(item.price),
  }));

  if (items.length === 0) {
    items.push({
      id: `${id}-fallback`,
      productId: "",
      variantId: "",
      name: "Pesanan Urban' Attire",
      image: productall.blackTshirt,
      size: "-",
      color: "-",
      qty: 1,
      price: num(row.total, num(row.subtotal)),
    });
  }

  return {
    id,
    invoice: str(row.invoice, fallbackInvoice),
    createdAt,
    status,
    items,
    subtotal: num(row.subtotal, num(row.total)),
    shippingCost: num(row.shipping),
    discount: num(row.discount),
    total: num(row.total),
    paymentMethod: str(row.payment_method, "-"),
    shippingAddress: str(row.address, "-"),
    recipient: str(row.customer_name, "Pelanggan"),
    phone: str(row.phone, "-"),
    courier: str(row.courier, "Belum ditentukan"),
    trackingNumber: str(row.tracking_number) || undefined,
    tracking: buildTracking(status, createdAt),
  };
};

export default function useCustomerOrders() {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [loading, setLoading] = useState(true);
  const [isReal, setIsReal] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const { data: auth } = await supabase.auth.getUser();
        const userId = auth?.user?.id;
        const guestIds = getGuestOrderIds();

        let rows: Row[] = [];
        let fromDatabase = false;

        if (userId) {
          fromDatabase = true;
          const { data } = await supabase
            .from("orders")
            .select("*")
            .eq("user_id", userId)
            .order("created_at", { ascending: false });
          rows = Array.isArray(data) ? (data as Row[]) : [];
        } else if (guestIds.length > 0) {
          fromDatabase = true;
          const { data } = await supabase
            .from("orders")
            .select("*")
            .in("id", guestIds)
            .order("created_at", { ascending: false });
          rows = Array.isArray(data) ? (data as Row[]) : [];
        }

        if (!fromDatabase) {
          if (active) {
            setOrders(initialOrders);
            setIsReal(false);
            setLoading(false);
          }
          return;
        }

        let itemRows: Row[] = [];
        if (rows.length > 0) {
          const orderIds = rows.map((row) => str(row.id));
          const { data: itemsData } = await supabase
            .from("order_items")
            .select("*")
            .in("order_id", orderIds);
          itemRows = Array.isArray(itemsData) ? (itemsData as Row[]) : [];
        }

        const mapped = rows.map((row) => {
          const orderId = str(row.id);
          const itemsForOrder = itemRows.filter(
            (item) => str(item.order_id) === orderId
          );
          return mapOrderRow(row, itemsForOrder);
        });

        if (active) {
          setOrders(mapped);
          setIsReal(true);
          setLoading(false);
        }
      } catch (error) {
        console.error("Gagal memuat pesanan:", error);
        if (active) {
          setOrders(initialOrders);
          setIsReal(false);
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  return { orders, setOrders, loading, isReal };
}

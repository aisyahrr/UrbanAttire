import type { OrderAction, OrderStatus } from "@/types/customer";

export type OrderCardAction = {
  action: OrderAction;
  label: string;
  variant: "primary" | "secondary";
};

export function getOrderActions(status: OrderStatus): OrderCardAction[] {
  switch (status) {
    case "unpaid":
      return [{ action: "pay", label: "Bayar Sekarang", variant: "primary" }];
    case "packing":
    case "shipped":
      return [
        { action: "track", label: "Lacak Pengiriman", variant: "primary" },
      ];
    case "completed":
      return [
        { action: "review", label: "Beri Ulasan", variant: "primary" },
        { action: "rebuy", label: "Beli Lagi", variant: "secondary" },
      ];
    case "cancelled":
      return [{ action: "rebuy", label: "Beli Lagi", variant: "primary" }];
    case "returned":
      return [
        { action: "return", label: "Lihat Pengembalian", variant: "secondary" },
      ];
    default:
      return [];
  }
}

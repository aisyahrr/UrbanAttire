export type OrderStatus =
  | "unpaid"
  | "packing"
  | "shipped"
  | "completed"
  | "cancelled"
  | "returned";

export type OrderAction = "pay" | "track" | "review" | "rebuy" | "return";

export type OrderItem = {
  id: string;
  productId: string;
  variantId: string;
  name: string;
  image: string;
  size: string;
  color: string;
  qty: number;
  price: number;
};

export type TrackingStep = {
  label: string;
  description: string;
  timestamp?: string;
  done: boolean;
};

export type Order = {
  id: string;
  invoice: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  paymentMethod: string;
  shippingAddress: string;
  recipient: string;
  phone: string;
  courier: string;
  trackingNumber?: string;
  tracking: TrackingStep[];
};

export type WishlistItem = {
  id: string;
  name: string;
  image: string;
  price: number;
  oldPrice?: number;
  discount?: number;
  category: string;
  stock: number;
  rating?: number;
  sold?: number;
  size: string;
  color: string;
};

export type VoucherType = "shipping" | "discount" | "cashback";

export type Voucher = {
  id: string;
  code: string;
  title: string;
  description: string;
  type: VoucherType;
  amountLabel: string;
  minSpend: number;
  validUntil: string;
};

export type Address = {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
};

export type PaymentMethod = {
  id: string;
  name: string;
  number: string;
  isDefault: boolean;
};

export type CustomerProfile = {
  name: string;
  email: string;
  phone: string;
  birthDate: string;
  gender: "male" | "female";
  avatar: string | null;
  level: string;
  memberSince: string;
};

import type { CatalogProduct } from "@/types/catalog";
import type { PaymentMethod } from "@/types/order";

export type CartItemModifier = { id: string; name: string; price: number };
export type CartItem = {
  id: string;
  product: CatalogProduct;
  variant: { name: string; price: number; sku: string };
  sugar: string;
  ice: string;
  modifiers: CartItemModifier[];
  note: string;
  quantity: number;
};
export type PosPaymentMethod = Extract<PaymentMethod, "CASH" | "BANK_TRANSFER" | "CARD" | "OTHER">;
export type PosOrderType = "Tại quầy" | "Mang đi" | "Tại bàn" | "Giao hàng";

export const paymentLabels: Record<PosPaymentMethod, string> = {
  CASH: "Tiền mặt",
  BANK_TRANSFER: "Chuyển khoản / QR",
  CARD: "Thẻ",
  OTHER: "Khác",
};
export const orderTypes: PosOrderType[] = ["Tại quầy", "Mang đi", "Tại bàn", "Giao hàng"];

export function cartItemPrice(item: CartItem) {
  return (item.variant.price + item.modifiers.reduce((sum, modifier) => sum + modifier.price, 0)) * item.quantity;
}

export function cartTotal(items: CartItem[]) {
  return items.reduce((sum, item) => sum + cartItemPrice(item), 0);
}

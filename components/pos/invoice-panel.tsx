"use client";

import { Edit3, ShoppingBag, Trash2, UserPlus } from "lucide-react";
import { QuantityControl } from "@/components/pos/quantity-control";
import { Button } from "@/components/ui";
import { cartItemPrice, money } from "@/types/pos";
import type { CartItem } from "@/types/pos";

type InvoicePanelProps = {
  number: number;
  cart: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  onQuantityChange: (id: string, quantity: number) => void;
  onEdit: (item: CartItem) => void;
  onDelete: (id: string) => void;
  onToggleDiscount: () => void;
  onClear: () => void;
  onPay: () => void;
};

const describeOptions = (item: CartItem) => [item.variant.name, item.sugar && `${item.sugar} đường`, item.ice].filter(Boolean).join(" · ");

export function InvoicePanel({
  number,
  cart,
  subtotal,
  discount,
  total,
  onQuantityChange,
  onEdit,
  onDelete,
  onToggleDiscount,
  onClear,
  onPay,
}: InvoicePanelProps) {
  return (
    <aside aria-label="Hoá đơn" className="flex min-h-0 flex-col border-l bg-surface">
      <div className="border-b p-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Hoá đơn</p>
            <h2 className="text-lg font-semibold">#TS-{number}</h2>
          </div>
          <Button variant="outline" size="sm">
            <UserPlus size={14} aria-hidden="true" /> Khách lẻ
          </Button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {cart.length ? (
          <ul className="flex flex-col gap-3">
            {cart.map((item) => (
              <li key={item.id} className="rounded-md border p-3">
                <div className="flex justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{item.product.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{describeOptions(item)}</p>
                    {item.modifiers.length > 0 && <p className="mt-1 text-xs text-muted-foreground">+ {item.modifiers.map((modifier) => modifier.name).join(", ")}</p>}
                    {item.note && <p className="mt-1 text-xs italic text-muted-foreground">Ghi chú: {item.note}</p>}
                  </div>
                  <strong className="whitespace-nowrap text-sm">{money(cartItemPrice(item))}</strong>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <QuantityControl value={item.quantity} onChange={(quantity) => onQuantityChange(item.id, quantity)} />
                  <div className="flex gap-1">
                    <button type="button" aria-label={`Sửa ${item.product.name}`} className="rounded p-2 text-muted-foreground hover:bg-surface-secondary" onClick={() => onEdit(item)}>
                      <Edit3 size={15} aria-hidden="true" />
                    </button>
                    <button type="button" aria-label={`Xoá ${item.product.name}`} className="rounded p-2 text-muted-foreground hover:bg-surface-secondary" onClick={() => onDelete(item.id)}>
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex min-h-40 flex-col items-center justify-center text-center text-sm text-muted-foreground">
            <ShoppingBag className="mb-3 text-primary" aria-hidden="true" />
            <p className="font-medium text-foreground">Chưa có món trong hoá đơn</p>
            <p className="mt-1 text-xs">Chọn món bên trái để bắt đầu.</p>
          </div>
        )}
      </div>

      <div className="shrink-0 border-t p-3">
        <div className="mb-3 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={onToggleDiscount}>
            Giảm giá {discount ? "(10K)" : ""}
          </Button>
          <Button variant="outline" size="sm" onClick={onClear}>
            Huỷ đơn
          </Button>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tổng tiền hàng</span>
            <span>{money(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Giảm giá</span>
            <span>-{money(discount)}</span>
          </div>
          <div className="mt-1 flex items-end justify-between border-t pt-3">
            <span className="font-semibold">KHÁCH CẦN TRẢ</span>
            <strong className="text-xl text-primary">{money(total)}</strong>
          </div>
        </div>
        <Button className="mt-3 h-12 w-full text-base" disabled={!cart.length} onClick={onPay}>
          THANH TOÁN <span className="opacity-80">{money(total)}</span>
        </Button>
      </div>
    </aside>
  );
}

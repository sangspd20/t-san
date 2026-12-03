"use client";

import { QuantityControl } from "@/components/pos/quantity-control";
import { Button } from "@/components/ui";
import { formatVND } from "@/lib/format";
import { cartItemPrice } from "@/types/pos";
import type { CartItem } from "@/types/pos";

type ProductSelectionSummaryProps = {
  item: CartItem;
  submitLabel: string;
  onQuantityChange: (quantity: number) => void;
  onSubmit: () => void;
};

export function ProductSelectionSummary({ item, submitLabel, onQuantityChange, onSubmit }: ProductSelectionSummaryProps) {
  const unitPrice = cartItemPrice({ ...item, quantity: 1 });
  const total = cartItemPrice(item);

  return (
    <aside aria-label="Món đang chọn" className="flex min-h-0 max-h-[45%] flex-col border-t bg-surface lg:max-h-none lg:border-l lg:border-t-0">
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Món đang chọn</p>
        <div>
          <p className="font-semibold">{item.product.name}</p>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            <dt className="text-muted-foreground">Size</dt>
            <dd>{item.variant.name}</dd>
            <dt className="text-muted-foreground">Đường</dt>
            <dd>{item.sugar || "—"}</dd>
            <dt className="text-muted-foreground">Đá</dt>
            <dd>{item.ice || "—"}</dd>
            <dt className="text-muted-foreground">Topping</dt>
            <dd>{item.modifiers.length ? item.modifiers.map((modifier) => modifier.name).join(", ") : "Không"}</dd>
          </dl>
        </div>
        <ul className="flex flex-col gap-1.5 border-t pt-3 text-sm">
          <li className="flex justify-between gap-3">
            <span>Size {item.variant.name}</span>
            <span>{formatVND(item.variant.price)}</span>
          </li>
          {item.modifiers.map((modifier) => (
            <li className="flex justify-between gap-3" key={modifier.id}>
              <span>{modifier.name}</span>
              <span>+{formatVND(modifier.price)}</span>
            </li>
          ))}
        </ul>
        {item.note && <p className="text-xs italic text-muted-foreground">Ghi chú: {item.note}</p>}
      </div>
      <div className="flex shrink-0 flex-col gap-3 border-t p-4 lg:p-5">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Tạm tính</span>
          <span className="text-sm">{formatVND(unitPrice)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Số lượng</span>
          <QuantityControl value={item.quantity} onChange={onQuantityChange} />
        </div>
        <div className="flex items-center justify-between border-t pt-3">
          <span className="font-semibold">TỔNG</span>
          <strong className="text-xl text-primary">{formatVND(total)}</strong>
        </div>
        <Button className="h-12 w-full text-base" onClick={onSubmit}>
          {submitLabel}
          <span className="opacity-80">{formatVND(total)}</span>
        </Button>
      </div>
    </aside>
  );
}

"use client";

import { ProductImage } from "@/components/pos/product-image";
import { formatVND } from "@/lib/format";
import type { CatalogProduct } from "@/types/catalog";

export function ProductInfoPanel({ product }: { product: CatalogProduct }) {
  const startingPrice = Math.min(...product.variants.map((variant) => variant.price));
  return (
    <aside
      aria-label="Thông tin sản phẩm"
      className="flex shrink-0 items-center gap-3 border-b bg-surface p-3 lg:flex-col lg:items-stretch lg:gap-4 lg:border-b-0 lg:border-r lg:p-5"
    >
      <div className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-surface-secondary lg:aspect-square lg:size-auto lg:w-full">
        <ProductImage src={product.image} alt={product.name} sizes="(min-width: 1024px) 24vw, 96px" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{product.category}</p>
        <p className="mt-1 font-semibold leading-snug">{product.name}</p>
        <p className="mt-1 text-sm text-muted-foreground">Từ {formatVND(startingPrice)}</p>
      </div>
    </aside>
  );
}

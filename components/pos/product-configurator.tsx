"use client";

import * as React from "react";
import { ArrowLeft } from "lucide-react";
import { ProductInfoPanel } from "@/components/pos/product-info-panel";
import { ProductOptionsPanel } from "@/components/pos/product-options-panel";
import { ProductSelectionSummary } from "@/components/pos/product-selection-summary";
import { Button } from "@/components/ui";
import { toppingOptions } from "@/data/pos-options";
import { formatVND } from "@/lib/format";
import type { CatalogProduct } from "@/types/catalog";
import { cartItemPrice } from "@/types/pos";
import type { CartItem } from "@/types/pos";

export type ConfigDraft = {
  variantName: string;
  sugar: string;
  ice: string;
  toppingIds: string[];
  note: string;
  quantity: number;
};

const DEFAULT_SUGAR = "50%";
const DEFAULT_ICE = "Bình thường";

let lineSequence = 0;
const nextLineId = (product: CatalogProduct) => {
  lineSequence += 1;
  return `${product.id}-${lineSequence}`;
};

export function requiresConfiguration(product: CatalogProduct) {
  return product.variants.length > 1 || product.modifierGroups.length > 0;
}

export function createDraft(product: CatalogProduct, editing?: CartItem): ConfigDraft {
  return {
    variantName: editing?.variant.name ?? product.variants[0]?.name ?? "Tiêu chuẩn",
    sugar: editing?.sugar ?? DEFAULT_SUGAR,
    ice: editing?.ice ?? DEFAULT_ICE,
    toppingIds: editing?.modifiers.map((modifier) => modifier.id) ?? [],
    note: editing?.note ?? "",
    quantity: editing?.quantity ?? 1,
  };
}

export function buildConfiguredItem(product: CatalogProduct, draft: ConfigDraft, id: string): CartItem {
  const variant = product.variants.find((option) => option.name === draft.variantName) ?? product.variants[0];
  return {
    id,
    product,
    variant: { name: variant.name, price: variant.price, sku: variant.sku },
    sugar: draft.sugar,
    ice: draft.ice,
    modifiers: toppingOptions
      .filter((topping) => draft.toppingIds.includes(topping.id))
      .map((topping) => ({ id: topping.id, name: topping.name, price: topping.price })),
    note: draft.note,
    quantity: draft.quantity,
  };
}

export function createDirectItem(product: CatalogProduct): CartItem {
  return buildConfiguredItem(product, { ...createDraft(product), sugar: "", ice: "" }, nextLineId(product));
}

function ProductConfigHeader({ name, isEditing, total, onBack }: { name: string; isEditing: boolean; total: number; onBack: () => void }) {
  return (
    <header className="flex shrink-0 items-center justify-between gap-3 border-b bg-surface px-3 py-3 sm:px-5">
      <div className="flex min-w-0 items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          Quay lại bán hàng
        </Button>
        <div className="min-w-0 border-l pl-3">
          {isEditing && <p className="text-xs text-muted-foreground">Chỉnh sửa món</p>}
          <h2 id="product-configurator-title" className="truncate text-lg font-semibold">
            {name}
          </h2>
        </div>
      </div>
      <p className="shrink-0 text-lg font-semibold text-primary" aria-live="polite">
        {formatVND(total)}
      </p>
    </header>
  );
}

type ProductConfiguratorProps = {
  product: CatalogProduct;
  editing?: CartItem;
  onClose: () => void;
  onSubmit: (item: CartItem) => void;
};

export function ProductConfigurator({ product, editing, onClose, onSubmit }: ProductConfiguratorProps) {
  const [draft, setDraft] = React.useState<ConfigDraft>(() => createDraft(product, editing));

  React.useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  const updateDraft = (patch: Partial<ConfigDraft>) => setDraft((current) => ({ ...current, ...patch }));
  const toggleTopping = (toppingId: string) =>
    setDraft((current) => ({
      ...current,
      toppingIds: current.toppingIds.includes(toppingId)
        ? current.toppingIds.filter((id) => id !== toppingId)
        : [...current.toppingIds, toppingId],
    }));

  const previewItem = buildConfiguredItem(product, draft, editing?.id ?? "preview");
  const submit = () => onSubmit(buildConfiguredItem(product, draft, editing?.id ?? nextLineId(product)));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-configurator-title"
      className="fixed inset-0 z-50 flex h-dvh flex-col bg-background"
    >
      <ProductConfigHeader
        name={product.name}
        isEditing={editing !== undefined}
        total={cartItemPrice(previewItem)}
        onBack={onClose}
      />
      <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,24%)_minmax(0,1fr)_minmax(0,28%)]">
        <ProductInfoPanel product={product} />
        <ProductOptionsPanel product={product} draft={draft} onUpdate={updateDraft} onToggleTopping={toggleTopping} />
        <ProductSelectionSummary
          item={previewItem}
          submitLabel={editing ? "CẬP NHẬT MÓN" : "THÊM VÀO ĐƠN"}
          onQuantityChange={(quantity) => updateDraft({ quantity })}
          onSubmit={submit}
        />
      </div>
    </div>
  );
}

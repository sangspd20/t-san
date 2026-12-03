"use client";

import { Check } from "lucide-react";
import type { ConfigDraft } from "@/components/pos/product-configurator";
import { iceOptions, sugarOptions, toppingOptions } from "@/data/pos-options";
import { formatVND } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CatalogProduct } from "@/types/catalog";

type ProductVariant = CatalogProduct["variants"][number];

const choiceClass = (selected: boolean) =>
  cn(
    "flex min-h-12 items-center justify-center gap-1.5 rounded-md border px-2 text-sm font-medium transition-colors",
    selected ? "border-primary bg-primary-muted text-primary" : "bg-surface hover:bg-surface-secondary",
  );

const cardClass = (selected: boolean) =>
  cn(
    "flex min-h-16 flex-col items-start justify-center gap-1 rounded-md border p-3 text-left transition-colors",
    selected ? "border-primary bg-primary-muted text-primary" : "bg-surface hover:bg-surface-secondary",
  );

function OptionSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
      {children}
    </div>
  );
}

function SizeSelector({ variants, value, onChange }: { variants: ProductVariant[]; value: string; onChange: (name: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {variants.map((variant) => {
        const selected = variant.name === value;
        return (
          <button key={variant.sku} type="button" aria-pressed={selected} onClick={() => onChange(variant.name)} className={cardClass(selected)}>
            <span className="flex w-full items-center justify-between gap-2 text-sm font-semibold">
              {variant.name}
              {selected && <Check size={16} aria-hidden="true" />}
            </span>
            <span className="text-sm text-muted-foreground">{formatVND(variant.price)}</span>
          </button>
        );
      })}
    </div>
  );
}

function ChoiceGroup({ options, value, onChange, columns }: { options: string[]; value: string; onChange: (value: string) => void; columns: string }) {
  return (
    <div className={cn("grid gap-2", columns)}>
      {options.map((option) => {
        const selected = option === value;
        return (
          <button key={option} type="button" aria-pressed={selected} onClick={() => onChange(option)} className={choiceClass(selected)}>
            {selected && <Check size={14} aria-hidden="true" />}
            {option}
          </button>
        );
      })}
    </div>
  );
}

function SugarSelector({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <ChoiceGroup options={sugarOptions} value={value} onChange={onChange} columns="grid-cols-3 sm:grid-cols-5" />;
}

function IceSelector({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <ChoiceGroup options={iceOptions} value={value} onChange={onChange} columns="grid-cols-2 xl:grid-cols-4" />;
}

function ToppingSelector({ selectedIds, onToggle }: { selectedIds: string[]; onToggle: (id: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 xl:grid-cols-3">
      {toppingOptions.map((topping) => {
        const selected = selectedIds.includes(topping.id);
        return (
          <button key={topping.id} type="button" aria-pressed={selected} onClick={() => onToggle(topping.id)} className={cardClass(selected)}>
            <span className="flex w-full items-center justify-between gap-2 text-sm font-semibold">
              {topping.name}
              {selected && <Check size={16} aria-hidden="true" />}
            </span>
            <span className="text-sm text-muted-foreground">+{formatVND(topping.price)}</span>
          </button>
        );
      })}
    </div>
  );
}

type ProductOptionsPanelProps = {
  product: CatalogProduct;
  draft: ConfigDraft;
  onUpdate: (patch: Partial<ConfigDraft>) => void;
  onToggleTopping: (id: string) => void;
};

export function ProductOptionsPanel({ product, draft, onUpdate, onToggleTopping }: ProductOptionsPanelProps) {
  return (
    <section aria-label="Tuỳ chọn món" className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4 lg:p-5">
      <OptionSection title="Size">
        <SizeSelector variants={product.variants} value={draft.variantName} onChange={(variantName) => onUpdate({ variantName })} />
      </OptionSection>
      <OptionSection title="Mức đường">
        <SugarSelector value={draft.sugar} onChange={(sugar) => onUpdate({ sugar })} />
      </OptionSection>
      <OptionSection title="Mức đá">
        <IceSelector value={draft.ice} onChange={(ice) => onUpdate({ ice })} />
      </OptionSection>
      <OptionSection title="Topping">
        <ToppingSelector selectedIds={draft.toppingIds} onToggle={onToggleTopping} />
      </OptionSection>
      <OptionSection title="Ghi chú món">
        <textarea
          aria-label="Ghi chú món"
          value={draft.note}
          onChange={(event) => onUpdate({ note: event.target.value })}
          placeholder="Ví dụ: ít ngọt, không ống hút..."
          rows={2}
          className="w-full resize-none rounded-md border bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
        />
      </OptionSection>
    </section>
  );
}

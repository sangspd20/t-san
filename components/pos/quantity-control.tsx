"use client";

export function QuantityControl({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <div className="flex items-center rounded-md border bg-surface" role="group" aria-label="Số lượng">
      <button
        type="button"
        aria-label="Giảm số lượng"
        disabled={value <= 1}
        className="flex size-11 items-center justify-center text-lg hover:bg-surface-secondary disabled:opacity-40"
        onClick={() => onChange(Math.max(1, value - 1))}
      >
        −
      </button>
      <span className="min-w-8 text-center text-sm font-semibold" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label="Tăng số lượng"
        className="flex size-11 items-center justify-center text-lg hover:bg-surface-secondary"
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}

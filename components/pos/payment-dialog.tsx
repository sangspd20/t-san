"use client";

import * as React from "react";
import { Button, Dialog, DialogContent, DialogDescription, DialogTitle, Input, Label } from "@/components/ui";
import { money, paymentLabels } from "@/types/pos";
import type { PaymentMethod } from "@/types/pos";

const QUICK_CASH_AMOUNTS = [100000, 200000, 500000];

export function PaymentDialog({ total, onClose, onSuccess }: { total: number; onClose: () => void; onSuccess: () => void }) {
  const [method, setMethod] = React.useState<PaymentMethod>("cash");
  const [paid, setPaid] = React.useState(0);
  const [error, setError] = React.useState("");
  const change = paid - total;

  const submit = () => {
    if (method === "cash" && paid < total) {
      setError("Số tiền khách đưa chưa đủ.");
      return;
    }
    onSuccess();
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-2xl">
        <div className="flex flex-col gap-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-primary">Thanh toán</p>
            <DialogTitle className="mt-1 text-xl font-semibold">Khách cần trả {money(total)}</DialogTitle>
            <DialogDescription className="sr-only">Chọn phương thức thanh toán và xác nhận đơn.</DialogDescription>
          </div>
          <div className="grid gap-5 sm:grid-cols-[0.8fr_1.2fr]">
            <div role="group" aria-label="Phương thức thanh toán" className="flex flex-col gap-2">
              {(Object.keys(paymentLabels) as PaymentMethod[]).map((key) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={method === key}
                  className={`flex min-h-12 items-center rounded-md border px-3 text-left text-sm ${method === key ? "border-primary bg-primary-muted text-primary" : "hover:bg-surface-secondary"}`}
                  onClick={() => setMethod(key)}
                >
                  {paymentLabels[key]}
                </button>
              ))}
            </div>
            <div className="rounded-md bg-surface-secondary p-4">
              {method === "cash" ? (
                <>
                  <Label htmlFor="paid">Khách thanh toán</Label>
                  <Input
                    id="paid"
                    type="number"
                    inputMode="numeric"
                    value={paid || ""}
                    onChange={(event) => { setPaid(Number(event.target.value)); setError(""); }}
                    className="mt-2 h-11"
                  />
                  <div className="mt-4 flex justify-between text-sm">
                    <span>Tiền thừa</span>
                    <strong className={change < 0 ? "text-danger" : "text-success"}>{money(Math.max(change, 0))}</strong>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[total, ...QUICK_CASH_AMOUNTS].map((amount) => (
                      <button type="button" key={amount} className="rounded-md border bg-surface px-3 py-2 text-xs" onClick={() => setPaid(amount)}>
                        {amount === total ? "Đủ tiền" : money(amount)}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex min-h-36 flex-col items-center justify-center text-center">
                  <div className="mb-3 grid size-24 place-items-center rounded-md border-4 border-dashed border-primary text-xs text-primary">QR MOCK</div>
                  <p className="text-sm font-medium">{paymentLabels[method]}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Chờ thanh toán · {money(total)}</p>
                </div>
              )}
            </div>
          </div>
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>Huỷ</Button>
            <Button onClick={submit}>XÁC NHẬN {money(total)}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

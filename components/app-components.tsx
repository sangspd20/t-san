"use client";

import * as React from "react";
import { Coffee, PackageOpen } from "lucide-react";
import { Button, Dialog, DialogContent, DialogDescription, DialogTitle, Skeleton } from "@/components/ui";

export function AppLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Coffee size={19} />
      </div>
      <div>
        <div className="text-sm font-semibold leading-tight">T-San</div>
        <div className="text-[11px] text-muted-foreground">Tea & Coffee</div>
      </div>
    </div>
  );
}

export function EmptyState({
  title = "Chưa có dữ liệu",
  description = "Dữ liệu sẽ xuất hiện ở đây khi có hoạt động mới.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-surface px-6 py-12 text-center">
      <PackageOpen className="text-muted-foreground" size={28} aria-hidden="true" />
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="max-w-xs text-xs leading-5 text-muted-foreground">{description}</p>
    </div>
  );
}

export function LoadingSkeleton() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3" role="status" aria-label="Đang tải dữ liệu">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-9 w-full" />
      <Skeleton className="h-9 w-3/4" />
    </div>
  );
}

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
};

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Xác nhận",
  cancelLabel = "Quay lại",
  destructive = false,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <div className="flex flex-col gap-5">
          <div>
            <DialogTitle className="text-base font-semibold">{title}</DialogTitle>
            <DialogDescription className="mt-1 text-sm leading-6 text-muted-foreground">{description}</DialogDescription>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              {cancelLabel}
            </Button>
            <Button variant={destructive ? "destructive" : "default"} onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

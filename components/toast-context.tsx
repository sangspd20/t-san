"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, Info, XCircle, type LucideIcon } from "lucide-react";
import {
  Toast,
  ToastDescription,
  ToastProvider as ToastPrimitiveProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui";

type ToastTone = "success" | "error" | "warning" | "info";
type ToastInput = { title: string; description?: string; tone?: ToastTone };
type ToastItem = { id: number; title: string; description?: string; tone: ToastTone };
type Notify = (toast: ToastInput) => void;

const toneIcons: Record<ToastTone, { Icon: LucideIcon; className: string }> = {
  success: { Icon: CheckCircle2, className: "text-success" },
  error: { Icon: XCircle, className: "text-danger" },
  warning: { Icon: AlertTriangle, className: "text-warning" },
  info: { Icon: Info, className: "text-info" },
};

const ToastContext = React.createContext<Notify | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([]);
  const nextId = React.useRef(0);

  const notify = React.useCallback<Notify>(({ title, description, tone = "success" }) => {
    nextId.current += 1;
    const id = nextId.current;
    setItems((current) => [...current, { id, title, description, tone }]);
  }, []);

  const dismiss = React.useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      <ToastPrimitiveProvider swipeDirection="right" duration={4000}>
        {children}
        {items.map(({ id, title, description, tone }) => {
          const { Icon, className } = toneIcons[tone];
          return (
            <Toast key={id} onOpenChange={(open) => { if (!open) dismiss(id); }}>
              <div className="flex items-start gap-3">
                <Icon className={`mt-0.5 shrink-0 ${className}`} size={16} aria-hidden="true" />
                <div>
                  <ToastTitle className="text-sm font-medium">{title}</ToastTitle>
                  {description && <ToastDescription className="mt-1 text-xs text-muted-foreground">{description}</ToastDescription>}
                </div>
              </div>
            </Toast>
          );
        })}
        <ToastViewport />
      </ToastPrimitiveProvider>
    </ToastContext.Provider>
  );
}

export function useToast(): Notify {
  const notify = React.useContext(ToastContext);
  if (!notify) throw new Error("useToast must be used within ToastProvider");
  return notify;
}

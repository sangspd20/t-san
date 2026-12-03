"use client";

import Link from "next/link";
import { ClipboardList, Gauge, LayoutGrid, ShoppingCart, type LucideIcon } from "lucide-react";
import { isManagementRole, useAuth } from "@/components/auth-context";
import { cn } from "@/lib/utils";

const tabBase = "flex min-w-0 flex-col items-center justify-center gap-1 border-t-2 px-1 text-xs font-medium transition-colors";
const tabIdle = "border-transparent text-muted-foreground hover:text-foreground";
const tabLocked = "cursor-not-allowed border-transparent text-muted-foreground/50";
const LOCKED_TITLE = "Chỉ dành cho quản lý";

function TabContent({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <>
      <Icon size={20} aria-hidden="true" />
      <span className="max-w-full truncate">{label}</span>
    </>
  );
}

export function PosBottomNav({ onAreaClick }: { onAreaClick: () => void }) {
  const { user } = useAuth();
  const canManage = user ? isManagementRole(user.role) : false;

  return (
    <nav aria-label="Điều hướng POS" className="grid h-16 shrink-0 grid-cols-4 border-t bg-surface">
      <span aria-current="page" className={cn(tabBase, "border-primary text-primary")}>
        <TabContent icon={ShoppingCart} label="Bán hàng" />
      </span>

      {canManage ? (
        <Link href="/orders" className={cn(tabBase, tabIdle)}>
          <TabContent icon={ClipboardList} label="Đơn hàng" />
        </Link>
      ) : (
        <span aria-disabled="true" title={LOCKED_TITLE} className={cn(tabBase, tabLocked)}>
          <TabContent icon={ClipboardList} label="Đơn hàng" />
        </span>
      )}

      <button type="button" onClick={onAreaClick} className={cn(tabBase, tabIdle)}>
        <TabContent icon={LayoutGrid} label="Khu vực / Bàn" />
      </button>

      {canManage ? (
        <Link href="/dashboard" className={cn(tabBase, tabIdle)}>
          <TabContent icon={Gauge} label="Quản lý" />
        </Link>
      ) : (
        <span aria-disabled="true" title={LOCKED_TITLE} className={cn(tabBase, tabLocked)}>
          <TabContent icon={Gauge} label="Quản lý" />
        </span>
      )}
    </nav>
  );
}

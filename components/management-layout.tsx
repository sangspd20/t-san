"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  ChevronDown,
  Coffee,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Store,
  Truck,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { AppLogo } from "@/components/app-components";
import { ManagementRoute, useAuth } from "@/components/auth-context";
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui";
import { cn } from "@/lib/utils";
import { roleLabels } from "@/types/auth";

type NavItem = { label: string; icon: LucideIcon; href?: string };

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/pos", label: "Bán hàng POS", icon: ShoppingCart },
  { href: "/orders", label: "Đơn hàng", icon: Package },
  { href: "/online-orders", label: "Đơn online", icon: Truck },
  { href: "/products", label: "Sản phẩm", icon: Coffee },
  { href: "/categories", label: "Danh mục", icon: Package },
  { href: "/modifier-groups", label: "Nhóm tuỳ chọn", icon: Settings },
  { href: "/price-lists", label: "Bảng giá", icon: Store },
  { label: "Khách hàng", icon: Users },
  { href: "/reports", label: "Báo cáo", icon: BarChart3 },
];

const isActivePath = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

function DisabledNavItem({ label, icon: Icon }: NavItem) {
  return (
    <span
      aria-disabled="true"
      title="Sắp phát triển"
      className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted-foreground/60"
    >
      <Icon size={17} aria-hidden="true" />
      {label}
      <span className="ml-auto text-[10px] uppercase tracking-wide">Sắp phát triển</span>
    </span>
  );
}

export function ManagementPage({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`flex w-full flex-col gap-6 p-3 pb-4 sm:p-4 sm:pb-5 lg:p-5 lg:pb-6 ${className}`}>{children}</div>;
}

export function PageContainer({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1400px] px-3 pb-24 pt-3 sm:px-4 sm:pt-4 lg:px-6 lg:pt-5 ${className}`}>{children}</div>;
}

export function PageSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`flex w-full flex-col gap-4 ${className}`}>{children}</section>;
}

export function ManagementTable({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`w-full overflow-x-auto rounded-lg border border-border bg-card ${className}`}>{children}</div>;
}

export function ManagementLayout({ children }: { children: React.ReactNode }) {
  return (
    <ManagementRoute>
      <ManagementShell>{children}</ManagementShell>
    </ManagementRoute>
  );
}

function ManagementShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const closeNav = () => setOpen(false);
  const signOut = () => {
    logout();
    router.replace("/login");
  };

  return (
    <div className="min-h-screen bg-background">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r bg-surface transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b px-5">
          <AppLogo />
          <button className="rounded-md p-2 hover:bg-surface-secondary lg:hidden" onClick={closeNav} aria-label="Đóng menu">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="border-b px-4 py-4">
          <div className="mb-1 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Cửa hàng hiện tại</div>
          <div className="flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-sm font-medium">
            <span className="flex items-center gap-2">
              <Store size={15} className="text-primary" aria-hidden="true" />
              {user?.store}
            </span>
            <ChevronDown size={15} className="text-muted-foreground" aria-hidden="true" />
          </div>
        </div>
        <nav aria-label="Điều hướng quản lý" className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
          {navItems.map((item) =>
            item.href ? (
              <Link
                key={item.label}
                href={item.href}
                onClick={closeNav}
                aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
                  isActivePath(pathname, item.href)
                    ? "bg-primary-muted font-medium text-primary"
                    : "text-muted-foreground hover:bg-surface-secondary hover:text-foreground",
                )}
              >
                <item.icon size={17} aria-hidden="true" />
                {item.label}
              </Link>
            ) : (
              <DisabledNavItem key={item.label} {...item} />
            ),
          )}
          <div className="mt-auto">
            <DisabledNavItem label="Cài đặt" icon={Settings} />
          </div>
        </nav>
      </aside>
      {open && <button className="fixed inset-0 z-30 bg-foreground/20 lg:hidden" onClick={closeNav} aria-label="Đóng menu" />}
      <div className="lg:pl-64">
        <header className="flex h-16 items-center justify-between border-b bg-surface px-4 sm:px-6">
          <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Mở menu">
            <Menu size={18} aria-hidden="true" />
          </Button>
          <div className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
            <Store size={15} aria-hidden="true" />
            {user?.store}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-surface-secondary">
                <span className="flex size-8 items-center justify-center rounded-full bg-primary-muted text-xs font-semibold text-primary" aria-hidden="true">
                  {user?.name.split(" ").slice(-1)[0].slice(0, 1)}
                </span>
                <span className="hidden sm:block">
                  <span className="block text-sm font-medium">{user?.name}</span>
                  {user && <span className="block text-[11px] text-muted-foreground">{roleLabels[user.role]}</span>}
                </span>
                <ChevronDown size={14} className="text-muted-foreground" aria-hidden="true" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={signOut}>
                <LogOut size={15} aria-hidden="true" />
                Đăng xuất
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}

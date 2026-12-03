"use client";

import * as React from "react";
import { Bell, Coffee, MoreHorizontal, Search, ShoppingBag, UserPlus } from "lucide-react";
import { useAuth } from "@/components/auth-context";
import { InvoicePanel } from "@/components/pos/invoice-panel";
import { PaymentDialog } from "@/components/pos/payment-dialog";
import { PosBottomNav } from "@/components/pos/pos-bottom-nav";
import { ProductConfigurator, createDirectItem, requiresConfiguration } from "@/components/pos/product-configurator";
import { ProductImage } from "@/components/pos/product-image";
import { Badge, Button, Dialog, DialogContent, DialogTitle, Input } from "@/components/ui";
import { categories, products } from "@/services/catalog-service";
import type { CatalogProduct } from "@/types/catalog";
import type { CartItem, PosOrderType } from "@/types/pos";
import { cartTotal, money, orderTypes } from "@/types/pos";

const TABLES_NOTICE = "Tính năng Khu vực / Bàn sẽ được hoàn thiện sau.";
const NOTICE_DURATION_MS = 3000;
const INITIAL_ORDER_NUMBER = 1052;
const DISCOUNT_AMOUNT = 10000;

type ConfiguringState = { product: CatalogProduct; editing?: CartItem };

function ProductTile({ product, onSelect }: { product: CatalogProduct; onSelect: (product: CatalogProduct) => void }) {
  const unavailable = product.status !== "ACTIVE";
  return (
    <button
      type="button"
      disabled={unavailable}
      onClick={() => onSelect(product)}
      className="flex min-h-44 flex-col overflow-hidden rounded-lg border bg-surface text-left transition-colors hover:border-primary focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-60"
    >
      <div className="relative aspect-[4/3] w-full bg-surface-secondary">
        <ProductImage src={product.image} alt="" sizes="(min-width: 1536px) 20vw, (min-width: 1280px) 25vw, 33vw" />
        {unavailable && <span className="absolute left-2 top-2 rounded-md bg-danger px-2 py-0.5 text-xs font-medium text-primary-foreground">Hết món</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2.5">
        <span className="line-clamp-2 text-sm font-semibold leading-5">{product.name}</span>
        <span className="mt-auto text-sm font-semibold text-primary">{money(product.price)}</span>
      </div>
    </button>
  );
}

export function PosScreen() {
  const { user } = useAuth();
  const [category, setCategory] = React.useState("Tất cả");
  const [query, setQuery] = React.useState("");
  const [orderType, setOrderType] = React.useState<PosOrderType>("Tại quầy");
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [configuring, setConfiguring] = React.useState<ConfiguringState | null>(null);
  const [paymentOpen, setPaymentOpen] = React.useState(false);
  const [paid, setPaid] = React.useState(false);
  const [discount, setDiscount] = React.useState(0);
  const [orderNumber, setOrderNumber] = React.useState(INITIAL_ORDER_NUMBER);
  const [notice, setNotice] = React.useState("");

  React.useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), NOTICE_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const sellableCategories = categories.filter(
    (item) => item.status === "ACTIVE" && products.some((product) => product.status === "ACTIVE" && product.category === item.name),
  );
  const visibleProducts = products.filter(
    (product) =>
      (category === "Tất cả" || product.category === category) &&
      `${product.name} ${product.sku}`.toLowerCase().includes(query.toLowerCase()),
  );
  const subtotal = cartTotal(cart);
  const total = Math.max(0, subtotal - discount);

  const selectProduct = (product: CatalogProduct) => {
    if (requiresConfiguration(product)) {
      setConfiguring({ product });
      return;
    }
    setCart((items) => [...items, createDirectItem(product)]);
  };

  const commitItem = (item: CartItem) => {
    setCart((items) => (items.some((entry) => entry.id === item.id) ? items.map((entry) => (entry.id === item.id ? item : entry)) : [...items, item]));
    setConfiguring(null);
  };

  const updateQuantity = (id: string, quantity: number) =>
    setCart((items) => items.map((item) => (item.id === id ? { ...item, quantity } : item)));

  const deleteItem = (id: string) => setCart((items) => items.filter((item) => item.id !== id));

  const clearOrder = () => {
    setCart([]);
    setDiscount(0);
    setPaid(false);
    setOrderNumber((current) => current + 1);
  };

  return (
    <main className="flex h-dvh min-h-[620px] flex-col overflow-hidden bg-background">
      <header className="flex min-h-14 flex-wrap items-center gap-3 border-b bg-surface px-3 py-2 sm:px-4">
        <div className="flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground">
            <Coffee size={18} aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold">T-San POS</p>
            <p className="text-[11px] text-muted-foreground">Trung Mỹ Tây · Ca sáng</p>
          </div>
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:justify-center">
          <select aria-label="Loại đơn" value={orderType} onChange={(event) => setOrderType(event.target.value as PosOrderType)} className="h-10 rounded-md border bg-surface px-2 text-xs font-medium">
            {orderTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
          <div className="relative min-w-0 max-w-sm flex-1">
            <Search className="absolute left-3 top-3 text-muted-foreground" size={16} aria-hidden="true" />
            <Input aria-label="Tìm món / mã món" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm món / mã món..." className="h-10 pl-9" />
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="sm">
            <UserPlus size={15} aria-hidden="true" /> <span className="hidden sm:inline">Khách hàng</span>
          </Button>
          <Button variant="ghost" size="sm" aria-label="Thông báo">
            <Bell size={17} aria-hidden="true" />
          </Button>
          <div className="hidden text-right sm:block">
            <p className="text-xs font-medium">{user?.name ?? "Sang"}</p>
            <p className="text-[11px] text-muted-foreground">Thu ngân</p>
          </div>
          <Button variant="ghost" size="sm" aria-label="Tuỳ chọn">
            <MoreHorizontal size={17} aria-hidden="true" />
          </Button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[150px_minmax(0,1fr)_minmax(330px,36%)]">
        <nav aria-label="Danh mục" className="hidden overflow-y-auto border-r bg-surface p-2 lg:block">
          <p className="px-2 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Danh mục</p>
          {["Tất cả", ...sellableCategories.map((item) => item.name)].map((name) => (
            <button
              type="button"
              key={name}
              aria-pressed={category === name}
              className={`mb-1 flex min-h-11 w-full items-center rounded-md px-3 text-left text-sm ${category === name ? "bg-primary-muted font-medium text-primary" : "hover:bg-surface-secondary"}`}
              onClick={() => setCategory(name)}
            >
              {name}
            </button>
          ))}
        </nav>

        <section aria-label="Danh sách món" className="min-h-0 overflow-y-auto p-3 sm:p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">{category}</p>
              <h1 className="text-lg font-semibold">Chọn món</h1>
            </div>
            <Badge>{visibleProducts.length} món</Badge>
          </div>
          {visibleProducts.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              {visibleProducts.map((product) => (
                <ProductTile key={product.id} product={product} onSelect={selectProduct} />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border bg-surface p-8 text-center text-sm text-muted-foreground">Không tìm thấy món phù hợp.</div>
          )}
        </section>

        <InvoicePanel
          number={orderNumber}
          cart={cart}
          subtotal={subtotal}
          discount={discount}
          total={total}
          onQuantityChange={updateQuantity}
          onEdit={(item) => setConfiguring({ product: item.product, editing: item })}
          onDelete={deleteItem}
          onToggleDiscount={() => setDiscount((value) => (value ? 0 : DISCOUNT_AMOUNT))}
          onClear={clearOrder}
          onPay={() => setPaymentOpen(true)}
        />
      </div>

      {!configuring && <PosBottomNav onAreaClick={() => setNotice(TABLES_NOTICE)} />}

      {notice && (
        <p role="status" className="pointer-events-none fixed bottom-20 left-1/2 z-40 -translate-x-1/2 rounded-md border bg-surface px-4 py-2 text-sm shadow-md">
          {notice}
        </p>
      )}

      {configuring && (
        <ProductConfigurator
          product={configuring.product}
          editing={configuring.editing}
          onClose={() => setConfiguring(null)}
          onSubmit={commitItem}
        />
      )}

      {paymentOpen && (
        <PaymentDialog
          total={total}
          onClose={() => setPaymentOpen(false)}
          onSuccess={() => {
            setPaymentOpen(false);
            setPaid(true);
          }}
        />
      )}

      {paid && (
        <Dialog open onOpenChange={(open) => { if (!open) setPaid(false); }}>
          <DialogContent aria-describedby={undefined}>
            <div className="text-center">
              <div className="mx-auto grid size-14 place-items-center rounded-full bg-primary-muted text-primary">
                <ShoppingBag aria-hidden="true" />
              </div>
              <DialogTitle className="mt-4 text-xl font-semibold">Thanh toán thành công</DialogTitle>
              <p className="mt-2 text-sm text-muted-foreground">
                Đơn #TS-{orderNumber} · {money(total)}
              </p>
              <div className="mt-6 flex gap-2">
                <Button variant="outline" className="flex-1">In hoá đơn</Button>
                <Button className="flex-1" onClick={clearOrder}>ĐƠN MỚI</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </main>
  );
}

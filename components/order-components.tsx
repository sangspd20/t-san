"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Printer, Search, X } from "lucide-react";
import { ConfirmDialog, EmptyState } from "@/components/app-components";
import { useAuth } from "@/components/auth-context";
import { ManagementLayout, PageContainer } from "@/components/management-layout";
import { useToast } from "@/components/toast-context";
import { Badge, Button, Input } from "@/components/ui";
import { formatDateTimeVN, formatVND } from "@/lib/format";
import { cn } from "@/lib/utils";
import { advanceOrder, cancelOrder, getOnlineOrders, getOrderById, getOrders } from "@/services/orders.service";
import {
  canCancel,
  channelLabels,
  nextStatusLabel,
  orderStatusLabels,
  paymentMethodLabels,
  paymentStatusLabels,
} from "@/types/order";
import type { Order, OrderChannel, OrderStatus, PaymentStatus } from "@/types/order";

type ChannelFilter = OrderChannel | "ALL";
type StatusFilter = OrderStatus | "ALL";
type PaymentFilter = PaymentStatus | "ALL";
type OrderFilters = { query: string; channel: ChannelFilter; status: StatusFilter; payment: PaymentFilter };

const DEFAULT_FILTERS: OrderFilters = { query: "", channel: "ALL", status: "ALL", payment: "ALL" };
const CHANNEL_OPTIONS: ChannelFilter[] = ["ALL", "POS", "WEB", "GRAB", "SHOPEEFOOD", "BEFOOD", "XANHSM"];
const STATUS_OPTIONS: StatusFilter[] = ["ALL", "NEW", "ACCEPTED", "PREPARING", "READY", "COMPLETED", "CANCELLED"];
const PAYMENT_OPTIONS: PaymentFilter[] = ["ALL", "PAID", "PENDING"];
const ONLINE_CHANNEL_OPTIONS: ChannelFilter[] = ["ALL", "GRAB", "SHOPEEFOOD", "BEFOOD", "XANHSM", "WEB"];
const ONLINE_STATUS_TABS: OrderStatus[] = ["NEW", "ACCEPTED", "PREPARING", "READY", "COMPLETED"];

const channelOptionLabel = (value: ChannelFilter) => (value === "ALL" ? "Tất cả kênh" : channelLabels[value]);
const statusOptionLabel = (value: StatusFilter) => (value === "ALL" ? "Tất cả trạng thái" : orderStatusLabels[value]);
const paymentOptionLabel = (value: PaymentFilter) => (value === "ALL" ? "Tất cả thanh toán" : paymentStatusLabels[value]);

const orderStatusStyles: Record<OrderStatus, string> = {
  NEW: "bg-warning/10 text-warning",
  ACCEPTED: "bg-info/10 text-info",
  PREPARING: "bg-info/10 text-info",
  READY: "bg-primary-muted text-primary",
  COMPLETED: "bg-success/10 text-success",
  CANCELLED: "bg-danger/10 text-danger",
};

function ChannelBadge({ channel }: { channel: OrderChannel }) {
  return <Badge className="border-transparent bg-primary-muted text-primary">{channelLabels[channel]}</Badge>;
}

function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge className={cn("border-transparent", orderStatusStyles[status])}>{orderStatusLabels[status]}</Badge>;
}

function matchesFilters(order: Order, filters: OrderFilters) {
  const query = filters.query.trim().toLowerCase();
  const searchable = `${order.orderNumber} ${order.customer.name} ${order.customer.phone ?? ""}`.toLowerCase();
  return (
    (!query || searchable.includes(query)) &&
    (filters.channel === "ALL" || order.channel === filters.channel) &&
    (filters.status === "ALL" || order.status === filters.status) &&
    (filters.payment === "ALL" || order.paymentStatus === filters.payment)
  );
}

function useOrderActions(onChanged: () => void) {
  const { user } = useAuth();
  const notify = useToast();
  const [pendingCancel, setPendingCancel] = React.useState<Order | null>(null);
  const actor = user?.name ?? "Hệ thống";

  const advance = (order: Order) => {
    const updated = advanceOrder(order.id, actor);
    if (!updated) return;
    notify({ tone: "success", title: `Đã cập nhật đơn ${order.orderNumber}`, description: `Trạng thái: ${orderStatusLabels[updated.status]}` });
    onChanged();
  };

  const confirmCancel = () => {
    if (!pendingCancel) return;
    const updated = cancelOrder(pendingCancel.id, actor);
    setPendingCancel(null);
    if (!updated) return;
    notify({ tone: "warning", title: `Đã huỷ đơn ${pendingCancel.orderNumber}` });
    onChanged();
  };

  return {
    advance,
    pendingCancel,
    requestCancel: (order: Order) => setPendingCancel(order),
    dismissCancel: () => setPendingCancel(null),
    confirmCancel,
  };
}

type OrderActions = ReturnType<typeof useOrderActions>;

function CancelOrderConfirm({ actions }: { actions: OrderActions }) {
  const { pendingCancel, dismissCancel, confirmCancel } = actions;
  return (
    <ConfirmDialog
      open={pendingCancel !== null}
      onOpenChange={(open) => {
        if (!open) dismissCancel();
      }}
      title={`Huỷ đơn ${pendingCancel?.orderNumber ?? ""}?`}
      description="Đơn hàng sẽ chuyển sang trạng thái Đã huỷ và không thể tiếp tục xử lý."
      confirmLabel="Huỷ đơn"
      destructive
      onConfirm={confirmCancel}
    />
  );
}

function FilterSelect<T extends string>({
  label,
  value,
  options,
  getLabel,
  onChange,
}: {
  label: string;
  value: T;
  options: T[];
  getLabel: (value: T) => string;
  onChange: (value: T) => void;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
      className="h-9 rounded-md border bg-background px-3 text-sm"
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {getLabel(option)}
        </option>
      ))}
    </select>
  );
}

function OrderSummaryMetrics({ orders }: { orders: Order[] }) {
  const countOf = (status: OrderStatus) => orders.filter((order) => order.status === status).length;
  const metrics = [
    { label: "Tất cả", value: orders.length },
    { label: "Mới", value: countOf("NEW") },
    { label: "Đang pha", value: countOf("PREPARING") },
    { label: "Sẵn sàng", value: countOf("READY") },
    { label: "Hoàn tất", value: countOf("COMPLETED") },
    { label: "Đã huỷ", value: countOf("CANCELLED") },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {metrics.map((metric) => (
        <div className="rounded-lg border bg-card px-3 py-3" key={metric.label}>
          <div className="text-xs text-muted-foreground">{metric.label}</div>
          <div className="mt-1 text-xl font-semibold">{metric.value}</div>
        </div>
      ))}
    </div>
  );
}

function OrderFilterToolbar({ filters, onChange }: { filters: OrderFilters; onChange: (next: OrderFilters) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-card p-3">
      <div className="relative min-w-52 flex-1">
        <Search className="absolute left-3 top-2.5 text-muted-foreground" size={16} aria-hidden="true" />
        <Input
          aria-label="Tìm đơn hàng"
          className="pl-9"
          placeholder="Mã đơn / tên khách / SĐT"
          value={filters.query}
          onChange={(event) => onChange({ ...filters, query: event.target.value })}
        />
      </div>
      <FilterSelect
        label="Kênh"
        value={filters.channel}
        options={CHANNEL_OPTIONS}
        getLabel={channelOptionLabel}
        onChange={(channel) => onChange({ ...filters, channel })}
      />
      <FilterSelect
        label="Trạng thái"
        value={filters.status}
        options={STATUS_OPTIONS}
        getLabel={statusOptionLabel}
        onChange={(status) => onChange({ ...filters, status })}
      />
      <FilterSelect
        label="Thanh toán"
        value={filters.payment}
        options={PAYMENT_OPTIONS}
        getLabel={paymentOptionLabel}
        onChange={(payment) => onChange({ ...filters, payment })}
      />
      <Button variant="ghost" onClick={() => onChange(DEFAULT_FILTERS)}>
        Đặt lại
      </Button>
    </div>
  );
}

const ORDER_TABLE_HEADINGS = ["Mã đơn", "Thời gian", "Kênh", "Khách hàng", "Số món", "Tổng tiền", "Thanh toán", "Trạng thái", "Nhân viên", "Thao tác"];

function OrdersTable({
  orders,
  onAdvance,
  onRequestCancel,
}: {
  orders: Order[];
  onAdvance: (order: Order) => void;
  onRequestCancel: (order: Order) => void;
}) {
  if (!orders.length) {
    return <EmptyState title="Không có đơn hàng phù hợp" description="Thử thay đổi bộ lọc hoặc từ khoá tìm kiếm." />;
  }
  return (
    <div className="overflow-x-auto rounded-lg border bg-card">
      <table className="w-full min-w-[980px] text-left text-sm">
        <thead className="border-b bg-muted text-xs text-muted-foreground">
          <tr>
            {ORDER_TABLE_HEADINGS.map((heading) => (
              <th scope="col" className="px-4 py-3 font-medium" key={heading}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const actionLabel = nextStatusLabel[order.status];
            return (
              <tr className="border-b last:border-0 hover:bg-muted/40" key={order.id}>
                <td className="px-4 py-3 font-medium">
                  <Link className="text-primary hover:underline" href={`/orders/${order.id}`}>
                    {order.orderNumber}
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{formatDateTimeVN(order.createdAt)}</td>
                <td className="px-4 py-3">
                  <ChannelBadge channel={order.channel} />
                </td>
                <td className="px-4 py-3">{order.customer.name}</td>
                <td className="px-4 py-3">{order.items.reduce((count, item) => count + item.quantity, 0)} món</td>
                <td className="px-4 py-3 text-right font-medium">{formatVND(order.totalAmount)}</td>
                <td className="px-4 py-3 text-xs">{paymentStatusLabels[order.paymentStatus]}</td>
                <td className="px-4 py-3">
                  <OrderStatusBadge status={order.status} />
                </td>
                <td className="px-4 py-3">{order.employeeName}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    {actionLabel && (
                      <Button size="sm" variant="outline" onClick={() => onAdvance(order)}>
                        {actionLabel}
                      </Button>
                    )}
                    {canCancel(order.status) && (
                      <Button size="sm" variant="ghost" aria-label={`Huỷ đơn ${order.orderNumber}`} onClick={() => onRequestCancel(order)}>
                        <X size={15} aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function OnlineOrderCard({ order, onAdvance }: { order: Order; onAdvance: (order: Order) => void }) {
  const actionLabel = nextStatusLabel[order.status];
  return (
    <article className="flex flex-col gap-3 rounded-lg border bg-card p-4" aria-label={`Đơn ${order.orderNumber}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <ChannelBadge channel={order.channel} />
            <span className="text-xs text-muted-foreground">{formatDateTimeVN(order.createdAt)}</span>
          </div>
          <Link href={`/orders/${order.id}`} className="mt-2 block font-semibold text-primary hover:underline">
            {order.orderNumber}
          </Link>
          <p className="mt-1 text-sm">
            {order.customer.name} · {order.items.length} món
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>
      <ul className="flex flex-col gap-1 border-t pt-3 text-sm text-muted-foreground">
        {order.items.map((item) => (
          <li className="flex justify-between gap-3" key={item.id}>
            <span>
              {item.productName} x{item.quantity}
            </span>
            <span>{formatVND(item.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-center justify-between gap-3">
        <strong>{formatVND(order.totalAmount)}</strong>
        {actionLabel && (
          <Button size="sm" onClick={() => onAdvance(order)}>
            {actionLabel}
          </Button>
        )}
      </div>
    </article>
  );
}

function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border bg-card p-4">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function OrderDetail({ initialOrder }: { initialOrder: Order }) {
  const [order, setOrder] = React.useState(initialOrder);
  const refresh = React.useCallback(() => setOrder((current) => getOrderById(current.id) ?? current), []);
  const actions = useOrderActions(refresh);
  const actionLabel = nextStatusLabel[order.status];

  return (
    <PageContainer>
      <Link href="/orders" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft size={16} aria-hidden="true" />
        Quay lại danh sách
      </Link>
      <div className="mb-5 mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold">Đơn {order.orderNumber}</h1>
            <ChannelBadge channel={order.channel} />
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{formatDateTimeVN(order.createdAt)}</p>
        </div>
        <Button variant="outline" disabled title="Kết nối máy in sẽ có ở giai đoạn sau.">
          <Printer size={16} aria-hidden="true" />
          In hóa đơn
        </Button>
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        {actionLabel && <Button onClick={() => actions.advance(order)}>{actionLabel}</Button>}
        {canCancel(order.status) && (
          <Button variant="outline" onClick={() => actions.requestCancel(order)}>
            Huỷ đơn
          </Button>
        )}
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
        <div className="flex flex-col gap-5">
          <section className="rounded-lg border bg-card p-4">
            <h2 className="mb-4 font-semibold">Món trong đơn</h2>
            {order.items.map((item) => (
              <div className="flex justify-between gap-3 border-b py-3 last:border-0" key={item.id}>
                <div>
                  <div className="font-medium">
                    {item.quantity}x {item.productName}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {[item.variantName, ...item.modifiers.map((modifier) => modifier.name)].filter(Boolean).join(" · ")}
                  </div>
                </div>
                <div className="font-medium">{formatVND(item.lineTotal)}</div>
              </div>
            ))}
            <div className="mt-4 flex flex-col gap-2 border-t pt-4 text-sm">
              <div className="flex justify-between">
                <span>Tạm tính</span>
                <span>{formatVND(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Giảm giá</span>
                <span>-{formatVND(order.discountAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span>Phí nền tảng</span>
                <span>{formatVND(order.platformFee)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold">
                <span>Tổng tiền</span>
                <span>{formatVND(order.totalAmount)}</span>
              </div>
            </div>
          </section>
          <section className="rounded-lg border bg-card p-4">
            <h2 className="mb-4 font-semibold">Lịch sử trạng thái</h2>
            <ol className="flex flex-col gap-4">
              {order.statusHistory.map((entry, index) => (
                <li className="flex gap-3" key={`${entry.at}-${index}`}>
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-medium">{entry.label}</div>
                    <div className="text-xs text-muted-foreground">
                      {formatDateTimeVN(entry.at)} · {entry.by}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <div className="flex flex-col gap-5">
          <InfoCard title="Khách hàng">
            <div className="font-medium">{order.customer.name}</div>
            {order.customer.phone && <div className="text-sm text-muted-foreground">{order.customer.phone}</div>}
            {order.customer.address && <div className="mt-2 text-sm text-muted-foreground">{order.customer.address}</div>}
          </InfoCard>
          <InfoCard title="Thanh toán">
            <div className="flex justify-between text-sm">
              <span>Trạng thái</span>
              <span>{paymentStatusLabels[order.paymentStatus]}</span>
            </div>
            <div className="mt-2 flex justify-between text-sm">
              <span>Phương thức</span>
              <span>{paymentMethodLabels[order.paymentMethod]}</span>
            </div>
            <div className="mt-2 flex justify-between font-semibold">
              <span>Số tiền</span>
              <span>{formatVND(order.totalAmount)}</span>
            </div>
          </InfoCard>
          <InfoCard title="Thông tin đơn">
            <div className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <span>Kênh</span>
                <span>{channelLabels[order.channel]}</span>
              </div>
              <div className="flex justify-between">
                <span>Nhân viên</span>
                <span>{order.employeeName}</span>
              </div>
              {order.externalOrderId && (
                <div className="flex justify-between">
                  <span>Mã ngoài</span>
                  <span>{order.externalOrderId}</span>
                </div>
              )}
            </div>
          </InfoCard>
        </div>
      </div>
      <CancelOrderConfirm actions={actions} />
    </PageContainer>
  );
}

export function OrdersScreen() {
  const [allOrders, setAllOrders] = React.useState<Order[]>(getOrders);
  const [filters, setFilters] = React.useState<OrderFilters>(DEFAULT_FILTERS);
  const refresh = React.useCallback(() => setAllOrders(getOrders()), []);
  const actions = useOrderActions(refresh);
  const visibleOrders = React.useMemo(() => allOrders.filter((order) => matchesFilters(order, filters)), [allOrders, filters]);

  return (
    <ManagementLayout>
      <PageContainer>
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">Đơn hàng</h1>
            <p className="mt-1 text-sm text-muted-foreground">Quản lý toàn bộ đơn hàng tại quầy và các kênh bán.</p>
          </div>
          <Button disabled title="Tính năng tạo đơn sẽ sớm khả dụng.">
            + Tạo đơn
          </Button>
        </div>
        <div className="flex flex-col gap-4">
          <OrderSummaryMetrics orders={allOrders} />
          <OrderFilterToolbar filters={filters} onChange={setFilters} />
          <OrdersTable orders={visibleOrders} onAdvance={actions.advance} onRequestCancel={actions.requestCancel} />
        </div>
        <CancelOrderConfirm actions={actions} />
      </PageContainer>
    </ManagementLayout>
  );
}

export function OnlineOrdersScreen() {
  const [orders, setOrders] = React.useState<Order[]>(getOnlineOrders);
  const [channel, setChannel] = React.useState<ChannelFilter>("ALL");
  const [tab, setTab] = React.useState<OrderStatus>("NEW");
  const refresh = React.useCallback(() => setOrders(getOnlineOrders()), []);
  const { advance } = useOrderActions(refresh);
  const ordersInChannel = orders.filter((order) => channel === "ALL" || order.channel === channel);
  const visibleOrders = ordersInChannel.filter((order) => order.status === tab);

  return (
    <ManagementLayout>
      <PageContainer>
        <div className="mb-5">
          <h1 className="text-2xl font-semibold">Đơn online</h1>
          <p className="mt-1 text-sm text-muted-foreground">Tiếp nhận và xử lý đơn từ các kênh bán online.</p>
        </div>
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Lọc theo kênh">
          {ONLINE_CHANNEL_OPTIONS.map((option) => (
            <Button
              key={option}
              size="sm"
              variant={channel === option ? "default" : "outline"}
              aria-pressed={channel === option}
              onClick={() => setChannel(option)}
            >
              {channelOptionLabel(option)}
            </Button>
          ))}
        </div>
        <div className="mb-5 flex gap-1 overflow-x-auto border-b" role="group" aria-label="Lọc theo trạng thái">
          {ONLINE_STATUS_TABS.map((status) => {
            const active = tab === status;
            const count = ordersInChannel.filter((order) => order.status === status).length;
            return (
              <button
                type="button"
                key={status}
                aria-pressed={active}
                onClick={() => setTab(status)}
                className={cn(
                  "flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm",
                  active ? "border-primary font-medium text-primary" : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {orderStatusLabels[status]}
                <span className="rounded-full bg-surface-secondary px-1.5 text-xs">{count}</span>
              </button>
            );
          })}
        </div>
        {visibleOrders.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleOrders.map((order) => (
              <OnlineOrderCard key={order.id} order={order} onAdvance={advance} />
            ))}
          </div>
        ) : (
          <EmptyState title="Không có đơn online phù hợp" description="Đơn mới từ các kênh online sẽ xuất hiện tại đây." />
        )}
      </PageContainer>
    </ManagementLayout>
  );
}

function OrderDetailContent({ id }: { id: string }) {
  const [order] = React.useState(() => getOrderById(id));
  if (!order) {
    return (
      <PageContainer>
        <EmptyState title="Không tìm thấy đơn hàng" description="Đơn hàng không tồn tại hoặc đã bị xoá." />
      </PageContainer>
    );
  }
  return <OrderDetail initialOrder={order} />;
}

export function OrderDetailRoute({ id }: { id: string }) {
  return (
    <ManagementLayout>
      <OrderDetailContent id={id} />
    </ManagementLayout>
  );
}

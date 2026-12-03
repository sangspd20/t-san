import { products } from "@/data/catalog";
import { getOrders } from "@/services/orders.service";
import { channelLabels } from "@/types/order";
import type { Order, OrderChannel, OrderStatus } from "@/types/order";
import { rangeLabel } from "@/types/report";
import type {
  ChannelRow,
  DashboardMetrics,
  HourlyRevenuePoint,
  ProductRow,
  ProfitRow,
  ReportMetrics,
  ReportRange,
  SalesRow,
} from "@/types/report";

/** Mock assumption until the backend supplies real cost data. */
const ESTIMATED_COGS_RATIO = 0.32;
const HOUR_MS = 60 * 60 * 1000;
const RANGE_WINDOW_MS: Record<ReportRange, number> = {
  today: 24 * HOUR_MS,
  "7d": 7 * 24 * HOUR_MS,
  "30d": 30 * 24 * HOUR_MS,
};
const PROCESSING_STATUSES: OrderStatus[] = ["NEW", "ACCEPTED", "PREPARING", "READY"];
const categoryByProductId = new Map(products.map((product) => [product.id, product.category]));

const sumBy = (rows: Order[], pick: (order: Order) => number) => rows.reduce((total, order) => total + pick(order), 0);
const percentOf = (part: number, whole: number) => (whole ? (part / whole) * 100 : 0);
const average = (total: number, count: number) => (count ? total / count : 0);

function ordersInRange(range: ReportRange, includeCancelled = false): Order[] {
  const since = Date.now() - RANGE_WINDOW_MS[range];
  return getOrders().filter(
    (order) => new Date(order.createdAt).getTime() >= since && (includeCancelled || order.status !== "CANCELLED"),
  );
}

export function getReportMetrics(range: ReportRange = "today"): ReportMetrics {
  const rows = ordersInRange(range);
  const revenue = sumBy(rows, (order) => order.subtotal);
  const discounts = sumBy(rows, (order) => order.discountAmount);
  const fees = sumBy(rows, (order) => order.platformFee);
  const netRevenue = revenue - discounts - fees;
  const cogs = revenue * ESTIMATED_COGS_RATIO;
  const grossProfit = netRevenue - cogs;
  return {
    revenue,
    orders: rows.length,
    aov: average(revenue, rows.length),
    discounts,
    fees,
    netRevenue,
    cogs,
    grossProfit,
    margin: percentOf(grossProfit, netRevenue),
    pending: rows.filter((order) => PROCESSING_STATUSES.includes(order.status)).length,
    cancelled: ordersInRange(range, true).filter((order) => order.status === "CANCELLED").length,
  };
}

export function getChannelReport(range: ReportRange = "today"): ChannelRow[] {
  const rows = ordersInRange(range);
  const total = sumBy(rows, (order) => order.subtotal);
  return (Object.keys(channelLabels) as OrderChannel[])
    .map((channel) => {
      const channelOrders = rows.filter((order) => order.channel === channel);
      const revenue = sumBy(channelOrders, (order) => order.subtotal);
      const discount = sumBy(channelOrders, (order) => order.discountAmount);
      const fees = sumBy(channelOrders, (order) => order.platformFee);
      return {
        channel,
        orders: channelOrders.length,
        revenue,
        discount,
        fees,
        netRevenue: revenue - discount - fees,
        aov: average(revenue, channelOrders.length),
        share: percentOf(revenue, total),
      };
    })
    .filter((row) => row.orders > 0);
}

export function getProductReport(range: ReportRange = "today"): ProductRow[] {
  type ProductTotals = Pick<ProductRow, "productId" | "name" | "category" | "quantity" | "revenue">;
  const totalsByProduct = new Map<string, ProductTotals>();
  ordersInRange(range).forEach((order) =>
    order.items.forEach((item) => {
      const existing = totalsByProduct.get(item.productId);
      totalsByProduct.set(item.productId, {
        productId: item.productId,
        name: item.productName,
        category: categoryByProductId.get(item.productId) ?? "Khác",
        quantity: (existing?.quantity ?? 0) + item.quantity,
        revenue: (existing?.revenue ?? 0) + item.lineTotal,
      });
    }),
  );
  const rows = [...totalsByProduct.values()];
  const totalRevenue = rows.reduce((total, row) => total + row.revenue, 0);
  return rows
    .map((row) => {
      const cogs = row.revenue * ESTIMATED_COGS_RATIO;
      const profit = row.revenue - cogs;
      return { ...row, share: percentOf(row.revenue, totalRevenue), cogs, profit, margin: percentOf(profit, row.revenue) };
    })
    .sort((a, b) => b.revenue - a.revenue);
}

export function getSalesReport(range: ReportRange = "today"): SalesRow[] {
  const metrics = getReportMetrics(range);
  return [
    {
      label: rangeLabel[range],
      orders: metrics.orders,
      revenue: metrics.revenue,
      discount: metrics.discounts,
      fees: metrics.fees,
      netRevenue: metrics.netRevenue,
      aov: metrics.aov,
    },
  ];
}

export function getProfitReport(range: ReportRange = "today"): ProfitRow[] {
  const metrics = getReportMetrics(range);
  return [
    {
      label: rangeLabel[range],
      revenue: metrics.revenue,
      discount: metrics.discounts,
      fees: metrics.fees,
      cogs: metrics.cogs,
      profit: metrics.grossProfit,
      margin: metrics.margin,
    },
  ];
}

function getHourlyRevenue(range: ReportRange = "today"): HourlyRevenuePoint[] {
  const revenueByHour = new Map<number, number>();
  ordersInRange(range).forEach((order) => {
    const hour = new Date(order.createdAt);
    hour.setMinutes(0, 0, 0);
    const key = hour.getTime();
    revenueByHour.set(key, (revenueByHour.get(key) ?? 0) + order.subtotal);
  });
  const points = [...revenueByHour.entries()].sort(([a], [b]) => a - b);
  const peak = Math.max(0, ...points.map(([, revenue]) => revenue));
  return points.map(([time, revenue]) => ({
    label: `${new Date(time).getHours()}h`,
    revenue,
    share: percentOf(revenue, peak),
  }));
}

export function getDashboardMetrics(range: ReportRange = "today"): DashboardMetrics {
  return {
    ...getReportMetrics(range),
    channels: getChannelReport(range),
    products: getProductReport(range),
    sales: getSalesReport(range),
    hourly: getHourlyRevenue(range),
    recentOrders: ordersInRange(range)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 7),
  };
}

"use client";

import * as React from "react";
import Link from "next/link";
import { Download, RefreshCw } from "lucide-react";
import { EmptyState } from "@/components/app-components";
import { ManagementLayout, ManagementPage, ManagementTable } from "@/components/management-layout";
import { useToast } from "@/components/toast-context";
import { Button } from "@/components/ui";
import { formatPercent, formatVND } from "@/lib/format";
import {
  getChannelReport,
  getProductReport,
  getProfitReport,
  getReportMetrics,
  getSalesReport,
} from "@/services/reports.service";
import { channelLabels } from "@/types/order";
import { rangeLabel } from "@/types/report";
import type { ChannelRow, ProductRow, ProfitRow, ReportMetrics, ReportRange, SalesRow } from "@/types/report";

type ReportKind = "sales" | "profit" | "products" | "channels";
type ReportRangeState = { range: ReportRange; setRange: (range: ReportRange) => void };
type Column<Row> = { header: string; cell: (row: Row) => React.ReactNode };

const RANGE_OPTIONS = Object.keys(rangeLabel) as ReportRange[];
const ReportRangeContext = React.createContext<ReportRangeState | null>(null);

function useReportRange(): ReportRangeState {
  const context = React.useContext(ReportRangeContext);
  if (!context) throw new Error("Report components must be rendered inside ReportPage");
  return context;
}

const salesColumns: Column<SalesRow>[] = [
  { header: "Kỳ", cell: (row) => row.label },
  { header: "Số đơn", cell: (row) => row.orders },
  { header: "Doanh thu", cell: (row) => formatVND(row.revenue) },
  { header: "Giảm giá", cell: (row) => formatVND(row.discount) },
  { header: "Phí nền tảng", cell: (row) => formatVND(row.fees) },
  { header: "Doanh thu thực", cell: (row) => formatVND(row.netRevenue) },
  { header: "AOV", cell: (row) => formatVND(row.aov) },
];

const profitColumns: Column<ProfitRow>[] = [
  { header: "Kỳ", cell: (row) => row.label },
  { header: "Doanh thu", cell: (row) => formatVND(row.revenue) },
  { header: "Giảm giá", cell: (row) => formatVND(row.discount) },
  { header: "Phí nền tảng", cell: (row) => formatVND(row.fees) },
  { header: "COGS ước tính", cell: (row) => formatVND(row.cogs) },
  { header: "Lợi nhuận", cell: (row) => formatVND(row.profit) },
  { header: "Margin", cell: (row) => formatPercent(row.margin) },
];

const productColumns: Column<ProductRow>[] = [
  { header: "Sản phẩm", cell: (row) => row.name },
  { header: "Danh mục", cell: (row) => row.category },
  { header: "SL bán", cell: (row) => row.quantity },
  { header: "Doanh thu", cell: (row) => formatVND(row.revenue) },
  { header: "Tỷ trọng", cell: (row) => formatPercent(row.share) },
  { header: "COGS ước tính", cell: (row) => formatVND(row.cogs) },
  { header: "Lợi nhuận", cell: (row) => formatVND(row.profit) },
  { header: "Margin", cell: (row) => formatPercent(row.margin) },
];

const channelColumns: Column<ChannelRow>[] = [
  { header: "Kênh", cell: (row) => channelLabels[row.channel] },
  { header: "Số đơn", cell: (row) => row.orders },
  { header: "Doanh thu", cell: (row) => formatVND(row.revenue) },
  { header: "AOV", cell: (row) => formatVND(row.aov) },
  { header: "Giảm giá", cell: (row) => formatVND(row.discount) },
  { header: "Phí nền tảng", cell: (row) => formatVND(row.fees) },
  { header: "Doanh thu thực", cell: (row) => formatVND(row.netRevenue) },
  { header: "Tỷ trọng", cell: (row) => formatPercent(row.share) },
];

function ReportTable<Row>({ rows, columns, getKey }: { rows: Row[]; columns: Column<Row>[]; getKey: (row: Row) => string }) {
  if (!rows.length) {
    return <EmptyState title="Chưa có dữ liệu trong kỳ này" description="Thử chọn khoảng thời gian khác." />;
  }
  return (
    <ManagementTable>
      <table className="w-full min-w-[760px] text-sm">
        <thead>
          <tr className="border-b bg-muted text-left text-xs text-muted-foreground">
            {columns.map((column) => (
              <th scope="col" className="px-4 py-3 font-medium" key={column.header}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr className="border-b last:border-0" key={getKey(row)}>
              {columns.map((column) => (
                <td className="px-4 py-3" key={column.header}>
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </ManagementTable>
  );
}

export function Kpis({ m }: { m: ReportMetrics }) {
  const items = [
    { label: "DOANH THU", value: formatVND(m.revenue) },
    { label: "ĐƠN HÀNG", value: String(m.orders) },
    { label: "GIÁ TRỊ ĐƠN TB", value: formatVND(m.aov) },
    { label: "GIẢM GIÁ", value: formatVND(m.discounts) },
    { label: "DOANH THU THỰC", value: formatVND(m.netRevenue) },
    { label: "ĐANG XỬ LÝ", value: String(m.pending) },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {items.map((item) => (
        <div className="rounded-lg border bg-card p-4" key={item.label}>
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground">{item.label}</p>
          <p className="mt-2 text-xl font-semibold">{item.value}</p>
        </div>
      ))}
    </div>
  );
}

function ChannelShareChart({ rows }: { rows: ChannelRow[] }) {
  if (!rows.length) return null;
  return (
    <section className="rounded-lg border bg-card p-4" aria-labelledby="channel-share-heading">
      <h2 id="channel-share-heading" className="font-semibold">
        Tỷ trọng doanh thu theo kênh
      </h2>
      <ul className="mt-4 flex flex-col gap-3">
        {rows.map((row) => (
          <li key={row.channel}>
            <div className="mb-1 flex justify-between text-xs">
              <span>{channelLabels[row.channel]}</span>
              <span>
                {formatVND(row.revenue)} · {formatPercent(row.share)}
              </span>
            </div>
            <div className="h-2 rounded-full bg-surface-secondary" aria-hidden="true">
              <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.max(row.share, 2)}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ReportToolbar() {
  const { range, setRange } = useReportRange();
  const notify = useToast();
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-card p-3">
      <select aria-label="Cơ sở" disabled className="h-9 rounded-md border bg-background px-3 text-sm text-muted-foreground">
        <option>T-San Tea & Coffee - Trung Mỹ Tây</option>
      </select>
      <select
        aria-label="Khoảng thời gian"
        value={range}
        onChange={(event) => setRange(event.target.value as ReportRange)}
        className="h-9 rounded-md border bg-background px-3 text-sm"
      >
        {RANGE_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {rangeLabel[option]}
          </option>
        ))}
      </select>
      <Button variant="outline" size="sm" onClick={() => setRange("today")}>
        <RefreshCw size={14} aria-hidden="true" />
        Đặt lại
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="ml-auto"
        onClick={() =>
          notify({
            tone: "info",
            title: "Xuất dữ liệu chưa khả dụng",
            description: "Chức năng này sẽ được kết nối khi có backend.",
          })
        }
      >
        <Download size={14} aria-hidden="true" />
        Xuất dữ liệu
      </Button>
    </div>
  );
}

export function ReportPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const [range, setRange] = React.useState<ReportRange>("today");
  const value = React.useMemo(() => ({ range, setRange }), [range]);
  return (
    <ManagementLayout>
      <ManagementPage>
        <div>
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <ReportRangeContext.Provider value={value}>
          <ReportToolbar />
          {children}
        </ReportRangeContext.Provider>
      </ManagementPage>
    </ManagementLayout>
  );
}

export function MetricReport({ kind }: { kind: ReportKind }) {
  const { range } = useReportRange();
  const metrics = getReportMetrics(range);
  switch (kind) {
    case "sales":
      return (
        <>
          <Kpis m={metrics} />
          <ReportTable rows={getSalesReport(range)} columns={salesColumns} getKey={(row) => row.label} />
        </>
      );
    case "profit":
      return (
        <>
          <Kpis m={metrics} />
          <ReportTable rows={getProfitReport(range)} columns={profitColumns} getKey={(row) => row.label} />
        </>
      );
    case "products":
      return (
        <>
          <Kpis m={metrics} />
          <ReportTable rows={getProductReport(range)} columns={productColumns} getKey={(row) => row.productId} />
        </>
      );
    case "channels": {
      const channelRows = getChannelReport(range);
      return (
        <>
          <Kpis m={metrics} />
          <ChannelShareChart rows={channelRows} />
          <ReportTable rows={channelRows} columns={channelColumns} getKey={(row) => row.channel} />
        </>
      );
    }
  }
}

const reportLinks = [
  { href: "/reports/sales", title: "Báo cáo bán hàng", description: "Doanh thu, đơn hàng và giá trị đơn trung bình." },
  { href: "/reports/products", title: "Báo cáo sản phẩm", description: "Món bán chạy, doanh thu và lợi nhuận ước tính." },
  { href: "/reports/channels", title: "Báo cáo kênh bán", description: "So sánh hiệu quả từng kênh bán hàng." },
  { href: "/reports/profit", title: "Báo cáo lợi nhuận", description: "Doanh thu thực, phí nền tảng và COGS ước tính." },
];

export function ReportsShell() {
  return (
    <ReportPage title="Báo cáo" description="Theo dõi hiệu quả bán hàng và hoạt động kinh doanh.">
      <div className="grid gap-3 md:grid-cols-2">
        {reportLinks.map((link) => (
          <Link key={link.href} href={link.href} className="rounded-lg border bg-card p-5 transition-colors hover:border-primary">
            <h2 className="font-semibold">{link.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{link.description}</p>
            <span className="mt-4 inline-block text-sm font-medium text-primary">Xem báo cáo →</span>
          </Link>
        ))}
      </div>
    </ReportPage>
  );
}

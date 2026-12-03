const vndNumberFormat = new Intl.NumberFormat("vi-VN");
const dateTimeFormat = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export const formatVND = (value: number) =>
  `${vndNumberFormat.format(Math.round(Number.isFinite(value) ? value : 0))}đ`;

export const formatPercent = (value: number) => `${(Number.isFinite(value) ? value : 0).toFixed(1)}%`;

export const formatDateTimeVN = (value: string) => dateTimeFormat.format(new Date(value));

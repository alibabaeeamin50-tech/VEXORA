const FA_LOCALE = "fa-IR";

export function toFiniteNumber(
  value: string | number | undefined | null,
): number {
  const amount = Number(value);

  return Number.isFinite(amount) ? amount : Number.NaN;
}

export function formatNumber(
  value: string | number,
  maximumFractionDigits = 0,
): string {
  const amount = toFiniteNumber(value);

  if (Number.isNaN(amount)) return "—";

  return new Intl.NumberFormat(FA_LOCALE, {
    maximumFractionDigits,
  }).format(amount);
}

/** اعداد بزرگ به صورت خلاصه: ۶۱۴ میلیارد، ۲.۳ میلیون ... */
export function formatCompact(
  value: string | number,
): string {
  const amount = toFiniteNumber(value);

  if (Number.isNaN(amount)) return "—";

  return new Intl.NumberFormat(FA_LOCALE, {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(amount);
}

/** قیمت با دقت متغیر برای دارایی‌های کم‌ارزش */
export function formatPrice(
  value: string | number,
): string {
  const amount = toFiniteNumber(value);

  if (Number.isNaN(amount)) return "—";

  return new Intl.NumberFormat(FA_LOCALE, {
    maximumFractionDigits: amount < 1 ? 8 : 0,
  }).format(amount);
}

/** درصد تغییر با علامت */
export function formatChange(
  value: number,
  maximumFractionDigits = 2,
): string {
  if (!Number.isFinite(value)) return "—";

  return `${new Intl.NumberFormat(FA_LOCALE, {
    maximumFractionDigits,
    signDisplay: "always",
  }).format(value)}٪`;
}

export function formatQuantity(
  value: string | number,
): string {
  return formatNumber(value, 6);
}

export function formatClock(
  value: string | number | Date,
): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(FA_LOCALE, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

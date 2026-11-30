const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const usdWhole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** $5,000 - للمبالغ الصحيحة */
export function formatUSD(amount: number, opts: { whole?: boolean } = {}): string {
  return (opts.whole ? usdWhole : usd).format(amount);
}

/**
 * وقت نسبي بالعربي: "منذ 4 دقائق"، "منذ ساعة"، "منذ 3 أيام".
 * بيتحسب على السيرفر (في Server Components) عشان ميحصلش hydration mismatch.
 */
export function relativeAr(iso: string, now: number = Date.now()): string {
  const diffMs = Math.max(0, now - new Date(iso).getTime());
  const min = Math.floor(diffMs / 60_000);
  if (min < 1) return "الآن";
  if (min < 60) return min === 1 ? "منذ دقيقة" : min === 2 ? "منذ دقيقتين" : `منذ ${min} دقائق`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return hr === 1 ? "منذ ساعة" : hr === 2 ? "منذ ساعتين" : `منذ ${hr} ساعات`;
  const day = Math.floor(hr / 24);
  return day === 1 ? "منذ يوم" : day === 2 ? "منذ يومين" : `منذ ${day} أيام`;
}

/** أيام المدة: "30 يومًا" */
export function daysAr(n: number): string {
  return `${n} يومًا`;
}

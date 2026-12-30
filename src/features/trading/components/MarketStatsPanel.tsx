import type { Market } from "../../../types/market";
import {
  formatChange,
  formatCompact,
  formatNumber,
  formatPrice,
} from "../../../utils/format";

type Props = {
  market: Market;
};

const STAT_ITEMS = [
  { key: "bid", label: "بهترین خرید" },
  { key: "ask", label: "بهترین فروش" },
  { key: "high", label: "سقف ۲۴ ساعت" },
  { key: "low", label: "کف ۲۴ ساعت" },
] as const;

export default function MarketStatsPanel({ market }: Props) {
  const last = Number(market.lastPrice);
  const low = Number(market.low24h);
  const high = Number(market.high24h);

  const hasRange =
    Number.isFinite(low) &&
    Number.isFinite(high) &&
    high > low &&
    Number.isFinite(last);

  const position = hasRange
    ? Math.min(
        100,
        Math.max(0, ((last - low) / (high - low)) * 100),
      )
    : 50;

  const totalOrders = market.bidCount + market.askCount;
  const isUp = market.change24h >= 0;

  return (
    <section className="terminal-panel market-stats-panel">
      <div className="terminal-panel-heading">
        <strong>آمار ۲۴ ساعته</strong>

        <span
          className={`change-pill ${
            isUp ? "is-up" : "is-down"
          }`}
        >
          {formatChange(market.change24h)}
        </span>
      </div>

      <div className="stats-range">
        <div className="stats-range-head">
          <span>کف روزانه</span>
          <strong>{formatPrice(low)}</strong>
        </div>

        <div className="stats-range-track">
          <span
            className="stats-range-fill"
            style={{ width: `${position}%` }}
          />

          <span
            className="stats-range-marker"
            style={{ left: `${position}%` }}
            title="موقعیت قیمت فعلی در بازه روزانه"
          />
        </div>

        <div className="stats-range-foot">
          <span>
            قیمت فعلی در {formatNumber(position, 0)}٪ بازه
          </span>
          <span>{formatPrice(high)}</span>
        </div>
      </div>

      <dl className="market-stats-grid">
        <div>
          <dt>آخرین قیمت</dt>
          <dd>{formatPrice(last)} تومان</dd>
        </div>

        <div>
          <dt>تغییر ۲۴ ساعت</dt>
          <dd className={isUp ? "text-up" : "text-down"}>
            {formatChange(market.change24h)}
          </dd>
        </div>

        {STAT_ITEMS.map((item) => (
          <div key={item.key}>
            <dt>{item.label}</dt>
            <dd>
              {formatPrice(
                item.key === "bid"
                  ? market.bidPrice
                  : item.key === "ask"
                    ? market.askPrice
                    : item.key === "high"
                      ? market.high24h
                      : market.low24h,
              )}
            </dd>
          </div>
        ))}

        <div>
          <dt>حجم ۲۴ ساعت ({market.baseAsset})</dt>
          <dd>{formatCompact(market.volume24h)}</dd>
        </div>

        <div>
          <dt>ارزش معاملات</dt>
          <dd>{formatCompact(market.quoteVolume24h)} تومان</dd>
        </div>
      </dl>

      <div className="market-stats-orders">
        <span>
          سفارش‌های خرید:{" "}
          <strong>{formatNumber(market.bidCount)}</strong>
        </span>

        <span>
          سفارش‌های فروش:{" "}
          <strong>{formatNumber(market.askCount)}</strong>
        </span>

        <span>
          مجموع سفارش‌ها:{" "}
          <strong>{formatNumber(totalOrders)}</strong>
        </span>
      </div>
    </section>
  );
}

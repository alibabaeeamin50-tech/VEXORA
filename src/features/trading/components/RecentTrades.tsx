
import type { RecentTrade } from "../../../types/marketDetails";

type Props = {
  trades: RecentTrade[];
  loading: boolean;
  error: boolean;
};

function formatPrice(value: string) {
  return new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: 0,
  }).format(Number(value));
}

function formatQuantity(value: string) {
  return new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: 6,
  }).format(Number(value));
}

function formatTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

export default function RecentTrades({
  trades,
  loading,
  error,
}: Props) {
  return (
    <section className="terminal-panel recent-trades-panel">
      <div className="terminal-panel-heading">
        <strong>آخرین معاملات بازار</strong>
        <span className="terminal-source-dot" />
      </div>

      <div className="recent-trades-head">
        <span>زمان</span>
        <span>نوع معامله</span>
        <span>قیمت</span>
        <span>مقدار</span>
      </div>

      {loading ? (
        <div className="terminal-empty">
          در حال دریافت معاملات...
        </div>
      ) : error ? (
        <div className="terminal-empty terminal-error">
          دریافت معاملات ناموفق بود.
        </div>
      ) : trades.length === 0 ? (
        <div className="terminal-empty">
          معامله‌ای برای نمایش موجود نیست.
        </div>
      ) : (
        <div className="recent-trades-list">
          {trades.slice(0, 10).map((trade, index) => (
            <div
              className="recent-trade-row"
              key={`${trade.timestamp}-${index}`}
            >
              <span className="trade-time">
                {formatTime(trade.timestamp)}
              </span>

              <span
                className={
                  trade.isBuyOrder
                    ? "trade-side trade-buy"
                    : "trade-side trade-sell"
                }
              >
                {trade.isBuyOrder ? "خرید" : "فروش"}
              </span>

              <strong
                className={
                  trade.isBuyOrder
                    ? "trade-price-buy"
                    : "trade-price-sell"
                }
              >
                {formatPrice(trade.price)}
              </strong>

              <span className="trade-quantity">
                {formatQuantity(trade.quantity)}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

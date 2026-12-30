import type { Market } from "../../../types/market";
import {
  formatChange,
  formatPrice,
} from "../../../utils/format";

type Props = {
  markets: Market[];
  loading: boolean;
};

const TICKER_SIZE = 14;

/**
 * نوار متحرک نرخ‌های لحظه‌ای بازار در بالای صفحه اصلی
 */
export default function MarketTicker({
  markets,
  loading,
}: Props) {
  if (loading && markets.length === 0) {
    return (
      <div className="landing-ticker landing-ticker-loading">
        در حال دریافت نرخ‌های زنده بازار...
      </div>
    );
  }

  if (markets.length === 0) return null;

  const items = markets.slice(0, TICKER_SIZE);
  const looped = [...items, ...items];

  return (
    <section
      className="landing-ticker"
      aria-label="نرخ لحظه‌ای بازار"
    >
      <div className="landing-ticker-track">
        {looped.map((market, index) => (
          <div
            className="landing-ticker-item"
            key={`${market.symbol}-${index}`}
            aria-hidden={index >= items.length}
          >
            <span className="landing-ticker-symbol">
              {market.baseAsset}
              <i>/</i>
              {market.quoteAsset}
            </span>

            <strong className="landing-ticker-price">
              {formatPrice(market.lastPrice)}
            </strong>

            <span
              className={
                market.change24h >= 0
                  ? "text-up"
                  : "text-down"
              }
            >
              {formatChange(market.change24h)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

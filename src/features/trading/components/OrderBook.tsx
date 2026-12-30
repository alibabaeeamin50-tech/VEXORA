
import type { DepthLevel } from "../../../types/marketDetails";

type Props = {
  asks: DepthLevel[];
  bids: DepthLevel[];
  loading: boolean;
  error: boolean;
};

function number(value: string | number) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) return 0;

  return parsed;
}

function formatPrice(value: string) {
  return new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: 0,
  }).format(number(value));
}

function formatQuantity(value: number) {
  return new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: 6,
  }).format(value);
}

export default function OrderBook({
  asks,
  bids,
  loading,
  error,
}: Props) {
  const visibleAsks = asks.slice(0, 7);
  const visibleBids = bids.slice(0, 7);

  const lowestAsk = number(asks[0]?.price ?? 0);
  const highestBid = number(bids[0]?.price ?? 0);

  const spread =
    lowestAsk > 0 && highestBid > 0
      ? lowestAsk - highestBid
      : 0;

  const allVolumes = [
    ...visibleAsks,
    ...visibleBids,
  ].map((item) => item.quantity);

  const maxVolume = Math.max(...allVolumes, 1);

  if (loading) {
    return (
      <section className="terminal-panel">
        <div className="terminal-panel-heading">
          <strong>دفتر سفارش</strong>
        </div>
        <div className="terminal-empty">
          در حال دریافت سفارش‌ها...
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="terminal-panel">
        <div className="terminal-panel-heading">
          <strong>دفتر سفارش</strong>
        </div>
        <div className="terminal-empty terminal-error">
          دریافت دفتر سفارش ناموفق بود.
        </div>
      </section>
    );
  }

  return (
    <section className="terminal-panel">
      <div className="terminal-panel-heading">
        <strong>دفتر سفارش</strong>
        <span className="terminal-source-dot" />
      </div>

      <div className="orderbook-head">
        <span>قیمت (تومان)</span>
        <span>مقدار</span>
        <span>مجموع</span>
      </div>

      <div className="orderbook-side orderbook-asks">
        {visibleAsks.map((item, index) => (
          <div
            className="orderbook-row"
            key={`ask-${item.price}-${index}`}
          >
            <div
              className="depth-background depth-sell"
              style={{
                width: `${Math.min(
                  100,
                  (item.quantity / maxVolume) * 100,
                )}%`,
              }}
            />

            <strong>{formatPrice(item.price)}</strong>
            <span>{formatQuantity(item.quantity)}</span>
            <span>{formatPrice(item.sum)}</span>
          </div>
        ))}

        {visibleAsks.length === 0 && (
          <div className="orderbook-empty">سفارش فروشی موجود نیست.</div>
        )}
      </div>

      <div className="orderbook-spread">
        <span>فاصله بهترین قیمت خرید و فروش</span>
        <strong>
          {spread > 0 ? formatPrice(String(spread)) : "—"}
        </strong>
      </div>

      <div className="orderbook-side orderbook-bids">
        {visibleBids.map((item, index) => (
          <div
            className="orderbook-row"
            key={`bid-${item.price}-${index}`}
          >
            <div
              className="depth-background depth-buy"
              style={{
                width: `${Math.min(
                  100,
                  (item.quantity / maxVolume) * 100,
                )}%`,
              }}
            />

            <strong>{formatPrice(item.price)}</strong>
            <span>{formatQuantity(item.quantity)}</span>
            <span>{formatPrice(item.sum)}</span>
          </div>
        ))}

        {visibleBids.length === 0 && (
          <div className="orderbook-empty">سفارش خریدی موجود نیست.</div>
        )}
      </div>
    </section>
  );
}

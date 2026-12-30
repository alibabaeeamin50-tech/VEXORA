import { useMemo } from "react";

import DepthChart from "../../../components/charts/DepthChart";
import PressureBar from "../../../components/charts/PressureBar";
import type { DepthLevel } from "../../../types/marketDetails";
import {
  formatCompact,
  formatNumber,
} from "../../../utils/format";

type Props = {
  bids: DepthLevel[];
  asks: DepthLevel[];
  loading: boolean;
  error: boolean;
};

function liquidity(levels: DepthLevel[]): number {
  return levels.reduce((sum, level) => {
    const price = Number(level.price);
    const quantity = Number(level.quantity);

    if (!Number.isFinite(price) || !Number.isFinite(quantity)) {
      return sum;
    }

    return sum + Math.max(0, price * quantity);
  }, 0);
}

export default function MarketDepthPanel({
  bids,
  asks,
  loading,
  error,
}: Props) {
  const { buyLiquidity, sellLiquidity, spread } = useMemo(() => {
    const bestBid = Number(bids[0]?.price ?? 0);
    const bestAsk = Number(asks[0]?.price ?? 0);

    return {
      buyLiquidity: liquidity(bids.slice(0, 30)),
      sellLiquidity: liquidity(asks.slice(0, 30)),
      spread:
        bestBid > 0 && bestAsk > 0
          ? bestAsk - bestBid
          : 0,
    };
  }, [bids, asks]);

  return (
    <section className="terminal-panel depth-panel">
      <div className="terminal-panel-heading">
        <strong>عمق بازار</strong>
        <span className="panel-badge">نمودار تجمعی</span>
      </div>

      {loading ? (
        <div className="terminal-empty">
          در حال دریافت عمق بازار...
        </div>
      ) : error ? (
        <div className="terminal-empty terminal-error">
          دریافت عمق بازار ناموفق بود.
        </div>
      ) : bids.length === 0 && asks.length === 0 ? (
        <div className="terminal-empty">
          دفتر سفارشی برای نمایش موجود نیست.
        </div>
      ) : (
        <>
          <DepthChart bids={bids} asks={asks} />

          <div className="depth-chart-meta">
            <div>
              <span>فاصله خرید و فروش</span>
              <strong>
                {spread > 0
                  ? `${formatNumber(spread, 0)} تومان`
                  : "—"}
              </strong>
            </div>

            <div>
              <span>نقدینگی خرید</span>
              <strong className="text-up">
                {formatCompact(buyLiquidity)}
              </strong>
            </div>

            <div>
              <span>نقدینگی فروش</span>
              <strong className="text-down">
                {formatCompact(sellLiquidity)}
              </strong>
            </div>
          </div>

          <PressureBar
            buyValue={buyLiquidity}
            sellValue={sellLiquidity}
            buyLabel="فشار خرید"
            sellLabel="فشار فروش"
          />
        </>
      )}
    </section>
  );
}

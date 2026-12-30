import { Link } from "react-router-dom";

import Sparkline from "../../../components/charts/Sparkline";

import type { Market } from "../../../types/market";
import type { SparklineSeries } from "../../../types/sparklines";

import {
  formatChange,
  formatCompact,
  formatPrice,
} from "../../../utils/format";

type Props = {
  markets: Market[];
  sparklines: Record<string, SparklineSeries>;
};

export default function MarketTable({
  markets,
  sparklines,
}: Props) {
  return (
    <div className="market-table">
      <div className="market-table-head live-market-row">
        <span>دارایی</span>
        <span>نمودار ۲۴ ساعت</span>
        <span>آخرین قیمت</span>
        <span>تغییر ۲۴ ساعت</span>
        <span>حجم ۲۴ ساعت</span>
      </div>

      {markets.map((market) => {
        const isUp = market.change24h >= 0;

        return (
          <Link
            className="market-table-row live-market-row market-row-link"
            key={market.symbol}
            to={`/trade?symbol=${market.symbol}`}
            title={`مشاهده نمودار و ترمینال ${market.name}`}
          >
            <div className="market-asset-cell">
              <span className="market-asset-symbol">
                {market.baseAsset.slice(0, 1)}
              </span>

              <span>
                <strong>{market.name}</strong>
                <small>{market.symbol}</small>
              </span>
            </div>

            <Sparkline
              points={
                sparklines[market.symbol]?.points ?? []
              }
              width={98}
              height={34}
              positive={isUp}
            />

            <div className="market-price-cell">
              <strong>
                {formatPrice(market.lastPrice)}
              </strong>

              <small>
                {market.quoteAsset === "TMN"
                  ? "تومان"
                  : market.quoteAsset}
              </small>
            </div>

            <span
              className={`market-change ${
                isUp ? "positive" : "negative"
              }`}
            >
              {formatChange(market.change24h)}
            </span>

            <span className="market-volume">
              {formatCompact(market.quoteVolume24h)}{" "}
              تومان
            </span>
          </Link>
        );
      })}
    </div>
  );
}

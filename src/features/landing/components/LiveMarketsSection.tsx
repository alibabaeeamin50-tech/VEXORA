import {
  ArrowLeft,
  ChartNoAxesCombined,
} from "lucide-react";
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
  loading: boolean;
};

const PREVIEW_SIZE = 6;

export default function LiveMarketsSection({
  markets,
  sparklines,
  loading,
}: Props) {
  const preview = [...markets]
    .sort(
      (a, b) =>
        Number(b.quoteVolume24h) -
        Number(a.quoteVolume24h),
    )
    .slice(0, PREVIEW_SIZE);

  return (
    <section
      className="landing-section"
      id="markets"
    >
      <div className="landing-container">
        <div className="landing-section-head">
          <div>
            <span className="landing-eyebrow">
              LIVE MARKET
            </span>
            <h2>بازار زنده رمزارزها</h2>
            <p>
              پرحجم‌ترین بازارهای تومانی با
              نمودارک تغییرات ۲۴ ساعته و
              به‌روزرسانی خودکار.
            </p>
          </div>

          <Link
            to="/markets"
            className="landing-text-link"
          >
            مشاهده همه بازارها
            <ArrowLeft size={14} />
          </Link>
        </div>

        <div className="landing-panel live-markets-panel">
          <div className="live-markets-head">
            <span>دارایی</span>
            <span>نمودار ۲۴ ساعت</span>
            <span>آخرین قیمت (تومان)</span>
            <span>تغییر ۲۴ ساعت</span>
            <span>حجم ۲۴ ساعت</span>
            <span className="live-markets-action">
              <ChartNoAxesCombined size={14} />
              معامله
            </span>
          </div>

          {loading && markets.length === 0 ? (
            <div className="landing-empty">
              در حال دریافت بازارهای زنده...
            </div>
          ) : preview.length === 0 ? (
            <div className="landing-empty">
              داده‌ای برای نمایش بازار موجود
              نیست.
            </div>
          ) : (
            preview.map((market) => {
              const isUp = market.change24h >= 0;

              return (
                <div
                  className="live-markets-row"
                  key={market.symbol}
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
                      sparklines[market.symbol]
                        ?.points ?? []
                    }
                    width={104}
                    height={34}
                    positive={isUp}
                  />

                  <strong className="live-markets-price">
                    {formatPrice(market.lastPrice)}
                  </strong>

                  <span
                    className={`change-pill ${
                      isUp ? "is-up" : "is-down"
                    }`}
                  >
                    {formatChange(market.change24h)}
                  </span>

                  <span className="live-markets-volume">
                    {formatCompact(
                      market.quoteVolume24h,
                    )}{" "}
                    تومان
                  </span>

                  <Link
                    to={`/trade?symbol=${market.symbol}`}
                    className="live-markets-trade"
                  >
                    نمودار و معامله
                    <ArrowLeft size={13} />
                  </Link>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}

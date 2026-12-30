import {
  ArrowLeft,
  CandlestickChart,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";

import PressureBar from "../../../components/charts/PressureBar";
import Sparkline from "../../../components/charts/Sparkline";

import type { Market } from "../../../types/market";
import type { MarketOverview } from "../../../types/overview";

import {
  formatChange,
  formatCompact,
  formatNumber,
  formatPrice,
} from "../../../utils/format";

type Props = {
  overview: MarketOverview | undefined;
  loading: boolean;
  featured: Market | undefined;
  featuredPoints: number[];
  isAuthenticated: boolean;
};

export default function HeroSection({
  overview,
  loading,
  featured,
  featuredPoints,
  isAuthenticated,
}: Props) {
  const sentimentUp =
    (overview?.sentiment ?? 0) >= 0;

  return (
    <section className="landing-hero">
      <div
        className="landing-hero-glow"
        aria-hidden="true"
      />

      <div className="landing-container landing-hero-inner">
        <div className="landing-hero-copy">
          <span className="landing-eyebrow">
            VEXORA DIGITAL EXCHANGE · داده زنده
            بازار
          </span>

          <h1>
            معامله‌گری،
            <span> با نگاهی شفاف‌تر.</span>
          </h1>

          <p>
            بازار رمزارز ایران را با نمودار
            شمعی حرفه‌ای، عمق بازار،
            نشانگرهای تکنیکال و داشبوردی
            زنده دنبال کنید؛ همه در یک فضای
            یکپارچه و خوانا.
          </p>

          <div className="landing-hero-actions">
            <Link
              to={
                isAuthenticated
                  ? "/dashboard"
                  : "/register"
              }
              className="landing-cta"
            >
              {isAuthenticated
                ? "رفتن به داشبورد"
                : "ساخت حساب رایگان"}
              <ArrowLeft size={17} />
            </Link>

            <Link
              to="/markets"
              className="landing-cta landing-cta-ghost"
            >
              مشاهده بازار زنده
            </Link>
          </div>

          <ul className="landing-hero-points">
            <li>
              <CandlestickChart size={15} />
              نمودار شمعی با RSI و MACD
            </li>

            <li>
              <ShieldCheck size={15} />
              احراز هویت و کنترل دسترسی
            </li>
          </ul>
        </div>

        <aside className="landing-hero-panel">
          <div className="landing-panel-head">
            <span className="landing-live-dot" />
            <strong>نمای زنده بازار</strong>

            <span className="landing-panel-time">
              {loading
                ? "در حال دریافت..."
                : overview
                  ? `بروزرسانی ${new Intl.DateTimeFormat(
                      "fa-IR",
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                      },
                    ).format(
                      new Date(overview.fetchedAt),
                    )}`
                  : "—"}
            </span>
          </div>

          {featured ? (
            <Link
              to={`/trade?symbol=${featured.symbol}`}
              className="landing-feature-card"
            >
              <div className="landing-feature-info">
                <span className="landing-feature-symbol">
                  {featured.baseAsset} /{" "}
                  {featured.quoteAsset}
                </span>

                <strong className="landing-feature-price">
                  {formatPrice(featured.lastPrice)}
                  <small> تومان</small>
                </strong>

                <span
                  className={`change-pill ${
                    featured.change24h >= 0
                      ? "is-up"
                      : "is-down"
                  }`}
                >
                  {formatChange(featured.change24h)}
                </span>
              </div>

              <Sparkline
                points={featuredPoints}
                width={168}
                height={64}
                positive={featured.change24h >= 0}
                strokeWidth={2}
              />
            </Link>
          ) : (
            <div className="landing-feature-card landing-feature-loading">
              در حال دریافت اطلاعات بازار...
            </div>
          )}

          <div className="landing-stat-grid">
            <div>
              <span>حجم ۲۴ ساعته</span>
              <strong>
                {overview
                  ? `${formatCompact(
                      overview.totals.quoteVolume24h,
                    )} تومان`
                  : "—"}
              </strong>
            </div>

            <div>
              <span>بازارهای فعال</span>
              <strong>
                {overview
                  ? formatNumber(
                      overview.totals.activeMarkets,
                    )
                  : "—"}
              </strong>
            </div>

            <div>
              <span>شاخص احساس بازار</span>
              <strong
                className={
                  sentimentUp ? "text-up" : "text-down"
                }
              >
                {overview
                  ? formatChange(overview.sentiment)
                  : "—"}
              </strong>
            </div>
          </div>

          {overview && (
            <div className="landing-breadth">
              <PressureBar
                compact
                buyValue={overview.breadth.gainers}
                sellValue={overview.breadth.losers}
                buyLabel="صعودی"
                sellLabel="نزولی"
              />
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}

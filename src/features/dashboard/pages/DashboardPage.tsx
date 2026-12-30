import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CandlestickChart,
  ChartNoAxesCombined,
  Gauge,
  Layers,
  ShieldCheck,
  TrendingUp,
  Wallet,
  Wifi,
} from "lucide-react";

import DonutChart, {
  type DonutSlice,
} from "../../../components/charts/DonutChart";
import PressureBar from "../../../components/charts/PressureBar";
import Sparkline from "../../../components/charts/Sparkline";
import { CHART_COLORS } from "../../../components/charts/chartPalette";
import PageHeading from "../../../components/ui/PageHeading";

import { useMarketOverview } from "../../markets/hooks/useMarketOverview";
import { useSparklines } from "../../markets/hooks/useSparklines";

import {
  formatChange,
  formatCompact,
  formatNumber,
  formatPrice,
} from "../../../utils/format";

import type { MarketMover } from "../../../types/overview";
import type { SparklineSeries } from "../../../types/sparklines";

const MAX_SPARK_SYMBOLS = 12;

const QUICK_LINKS = [
  {
    to: "/markets",
    icon: ChartNoAxesCombined,
    title: "بازار زنده",
    hint: "جدول کامل بازارها",
  },
  {
    to: "/trade",
    icon: CandlestickChart,
    title: "ترمینال معاملات",
    hint: "نمودار و عمق بازار",
  },
  {
    to: "/wallet",
    icon: Wallet,
    title: "کیف پول",
    hint: "دارایی‌ها و گردش حساب",
  },
  {
    to: "/verification",
    icon: ShieldCheck,
    title: "احراز هویت",
    hint: "تکمیل اطلاعات هویتی",
  },
] as const;

type MoverRowProps = {
  mover: MarketMover;
  points: number[];
};

function MoverRow({ mover, points }: MoverRowProps) {
  const isUp = mover.change24h >= 0;

  return (
    <Link
      to={`/trade?symbol=${mover.symbol}`}
      className="dash-mover-row"
    >
      <span className="market-asset-cell">
        <span className="market-asset-symbol">
          {mover.baseAsset.slice(0, 1)}
        </span>

        <span>
          <strong>{mover.name}</strong>
          <small>{mover.symbol}</small>
        </span>
      </span>

      <Sparkline
        points={points}
        width={76}
        height={30}
        positive={isUp}
      />

      <span className="dash-mover-price">
        {formatPrice(mover.lastPrice)}
      </span>

      <span
        className={`change-pill ${
          isUp ? "is-up" : "is-down"
        }`}
      >
        {formatChange(mover.change24h)}
      </span>
    </Link>
  );
}

type MoverColumnProps = {
  title: string;
  tone: "up" | "down";
  movers: MarketMover[];
  sparklines: Record<string, SparklineSeries>;
};

function MoverColumn({
  title,
  tone,
  movers,
  sparklines,
}: MoverColumnProps) {
  return (
    <div className="dash-mover-column">
      <span
        className={`dash-mover-title dash-mover-title-${tone}`}
      >
        {title}
      </span>

      <div className="dash-mover-list">
        {movers.map((mover) => (
          <MoverRow
            key={mover.symbol}
            mover={mover}
            points={
              sparklines[mover.symbol]?.points ?? []
            }
          />
        ))}

        {movers.length === 0 && (
          <span className="dash-empty">
            داده‌ای موجود نیست.
          </span>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const overviewQuery = useMarketOverview();
  const overview = overviewQuery.data;

  const moverSymbols = useMemo(
    () =>
      [
        ...(overview?.topGainers ?? []),
        ...(overview?.topLosers ?? []),
      ]
        .slice(0, MAX_SPARK_SYMBOLS)
        .map((mover) => mover.symbol),
    [overview],
  );

  const sparkQuery = useSparklines(moverSymbols, "60");
  const sparklines = sparkQuery.data?.sparklines ?? {};

  const dominanceSlices: DonutSlice[] = useMemo(() => {
    if (!overview) return [];

    const slices: DonutSlice[] =
      overview.dominance.slices.map((slice, index) => ({
        key: slice.symbol,
        label: slice.name,
        value: slice.quoteVolume24h,
        color:
          CHART_COLORS[index % CHART_COLORS.length],
      }));

    if (overview.dominance.otherShare > 0.5) {
      slices.push({
        key: "other",
        label: "سایر بازارها",
        value:
          (overview.dominance.otherShare / 100) *
          overview.totals.quoteVolume24h,
        color: "#3d4d43",
      });
    }

    return slices;
  }, [overview]);

  const maxTradedVolume = useMemo(
    () =>
      Math.max(
        ...(overview?.mostTraded.map(
          (slice) => slice.quoteVolume24h,
        ) ?? [1]),
        1,
      ),
    [overview],
  );

  const breadth = overview?.breadth;
  const sentimentUp = (overview?.sentiment ?? 0) >= 0;

  return (
    <div className="dashboard-page">
      <PageHeading
        eyebrow="OVERVIEW / نمای کلی"
        title="داشبورد بازار"
        description="خلاصه‌ای زنده از وضعیت بازار، پیشروها، سهم حجم معاملات و میانبرهای فضای معاملاتی شما."
        action={
          <span
            className={`market-live-badge ${
              overviewQuery.isError ? "market-error" : ""
            }`}
          >
            <Wifi size={14} />
            {overviewQuery.isError
              ? "عدم اتصال"
              : "داده زنده والکس"}
          </span>
        }
      />

      {overviewQuery.isError && (
        <div className="market-state market-state-error">
          <strong>دریافت آمار بازار ناموفق بود</strong>
          <span>
            اتصال سرور VEXORA را بررسی کنید و دوباره تلاش کنید.
          </span>
          <button
            type="button"
            className="market-retry"
            onClick={() => void overviewQuery.refetch()}
          >
            تلاش مجدد
          </button>
        </div>
      )}

      <section className="dash-stats">
        <article className="dash-stat">
          <div className="dash-stat-top">
            <span>حجم معاملات ۲۴ ساعته</span>
            <span className="dash-stat-icon">
              <Layers size={17} />
            </span>
          </div>

          <strong className="dash-stat-value">
            {overview
              ? formatCompact(
                  overview.totals.quoteVolume24h,
                )
              : "—"}
            <small> تومان</small>
          </strong>

          <span className="dash-stat-sub">
            {overview
              ? `بر پایه ${formatNumber(
                  overview.totals.activeMarkets,
                )} بازار فعال`
              : "در حال دریافت داده..."}
          </span>
        </article>

        <article className="dash-stat">
          <div className="dash-stat-top">
            <span>بازارهای فعال</span>
            <span className="dash-stat-icon">
              <ChartNoAxesCombined size={17} />
            </span>
          </div>

          <strong className="dash-stat-value">
            {overview
              ? formatNumber(
                  overview.totals.activeMarkets,
                )
              : "—"}
          </strong>

          <span className="dash-stat-sub">
            {overview
              ? `از مجموع ${formatNumber(
                  overview.totals.markets,
                )} بازار تومانی`
              : "در حال دریافت داده..."}
          </span>
        </article>

        <article className="dash-stat">
          <div className="dash-stat-top">
            <span>شاخص احساس بازار</span>
            <span className="dash-stat-icon">
              <Gauge size={17} />
            </span>
          </div>

          <strong
            className={`dash-stat-value ${
              sentimentUp ? "text-up" : "text-down"
            }`}
          >
            {overview
              ? formatChange(overview.sentiment)
              : "—"}
          </strong>

          <span className="dash-stat-sub">
            میانگین وزنی تغییرات بر اساس حجم
          </span>
        </article>

        <article className="dash-stat">
          <div className="dash-stat-top">
            <span>بهترین عملکرد ۲۴ ساعت</span>
            <span className="dash-stat-icon">
              <TrendingUp size={17} />
            </span>
          </div>

          <strong className="dash-stat-value text-up">
            {overview?.best
              ? formatChange(overview.best.change24h)
              : "—"}
          </strong>

          <span className="dash-stat-sub">
            {overview?.best
              ? `${overview.best.name} · ${formatPrice(
                  overview.best.lastPrice,
                )} تومان`
              : "در حال دریافت داده..."}
          </span>
        </article>
      </section>

      <div className="dash-grid">
        <div className="dash-column">
          <section className="dash-card">
            <div className="dash-card-head">
              <h2>پیشروهای بازار</h2>

              <Link
                to="/markets"
                className="dash-link"
              >
                همه بازارها
                <ArrowLeft size={13} />
              </Link>
            </div>

            <div className="dash-movers-split">
              <MoverColumn
                title="بیشترین رشد"
                tone="up"
                movers={overview?.topGainers ?? []}
                sparklines={sparklines}
              />

              <MoverColumn
                title="بیشترین افت"
                tone="down"
                movers={overview?.topLosers ?? []}
                sparklines={sparklines}
              />
            </div>
          </section>

          <section className="dash-card">
            <div className="dash-card-head">
              <h2>پرمعامله‌ترین بازارها</h2>
              <span className="dash-card-note">
                ارزش معاملات ۲۴ ساعت
              </span>
            </div>

            <div className="dash-volume-list">
              {(overview?.mostTraded ?? []).map(
                (slice) => (
                  <Link
                    key={slice.symbol}
                    to={`/trade?symbol=${slice.symbol}`}
                    className="dash-volume-row"
                  >
                    <div className="dash-volume-top">
                      <span className="dash-volume-name">
                        <strong>{slice.name}</strong>
                        <small>{slice.symbol}</small>
                      </span>

                      <span className="dash-volume-figures">
                        <strong>
                          {formatCompact(
                            slice.quoteVolume24h,
                          )}{" "}
                          تومان
                        </strong>
                        <em>
                          {formatNumber(slice.share, 1)}٪
                        </em>
                      </span>
                    </div>

                    <div className="dash-volume-track">
                      <span
                        className="dash-volume-fill"
                        style={{
                          width: `${Math.max(
                            4,
                            (slice.quoteVolume24h /
                              maxTradedVolume) *
                              100,
                          )}%`,
                        }}
                      />
                    </div>
                  </Link>
                ),
              )}

              {!overview && (
                <span className="dash-empty">
                  در حال دریافت داده بازار...
                </span>
              )}
            </div>
          </section>
        </div>

        <div className="dash-column">
          <section className="dash-card">
            <div className="dash-card-head">
              <h2>سهم از حجم معاملات</h2>
              <span className="dash-card-note">
                شش بازار نخست + سایر
              </span>
            </div>

            <div className="dash-dominance">
              <DonutChart
                slices={dominanceSlices}
                size={170}
                thickness={12}
                centerValue={
                  overview
                    ? formatCompact(
                        overview.totals.quoteVolume24h,
                      )
                    : "—"
                }
                centerLabel="تومان حجم ۲۴ ساعت"
              />

              <div className="dash-legend">
                {dominanceSlices.map((slice) => (
                  <div
                    className="dash-legend-item"
                    key={slice.key}
                  >
                    <span
                      className="dash-legend-dot"
                      style={{
                        background: slice.color,
                      }}
                    />

                    <span className="dash-legend-label">
                      {slice.label}
                    </span>

                    <strong>
                      {overview
                        ? `${formatNumber(
                            (slice.value /
                              Math.max(
                                overview.totals
                                  .quoteVolume24h,
                                1,
                              )) *
                              100,
                            1,
                          )}٪`
                        : "—"}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="dash-card">
            <div className="dash-card-head">
              <h2>قدرت بازار</h2>
              <span className="dash-card-note">
                بازارهای صعودی در برابر نزولی
              </span>
            </div>

            {breadth ? (
              <PressureBar
                buyValue={breadth.gainers}
                sellValue={breadth.losers}
                buyLabel="بازار صعودی"
                sellLabel="بازار نزولی"
              />
            ) : (
              <span className="dash-empty">
                در حال دریافت داده...
              </span>
            )}

            <div className="dash-highlight-list">
              {overview?.best && (
                <Link
                  to={`/trade?symbol=${overview.best.symbol}`}
                  className="dash-highlight"
                >
                  <span>
                    <small>بهترین عملکرد</small>
                    <strong>
                      {overview.best.name}
                    </strong>
                  </span>

                  <span className="change-pill is-up">
                    {formatChange(
                      overview.best.change24h,
                    )}
                  </span>
                </Link>
              )}

              {overview?.worst && (
                <Link
                  to={`/trade?symbol=${overview.worst.symbol}`}
                  className="dash-highlight"
                >
                  <span>
                    <small>ضعیف‌ترین عملکرد</small>
                    <strong>
                      {overview.worst.name}
                    </strong>
                  </span>

                  <span className="change-pill is-down">
                    {formatChange(
                      overview.worst.change24h,
                    )}
                  </span>
                </Link>
              )}
            </div>
          </section>
        </div>
      </div>

      <section className="dash-quick-grid">
        {QUICK_LINKS.map(
          ({ to, icon: Icon, title, hint }) => (
            <Link
              key={to}
              to={to}
              className="dash-quick"
            >
              <span className="dash-quick-icon">
                <Icon size={19} />
              </span>

              <span className="dash-quick-copy">
                <strong>{title}</strong>
                <small>{hint}</small>
              </span>

              <ArrowLeft
                size={15}
                className="dash-quick-arrow"
              />
            </Link>
          ),
        )}
      </section>
    </div>
  );
}

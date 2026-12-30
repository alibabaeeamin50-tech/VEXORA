import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Gauge,
  RefreshCw,
  Search,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";

import { toast } from "sonner";

import PageHeading from "../../../components/ui/PageHeading";
import PressureBar from "../../../components/charts/PressureBar";

import MarketTable from "../components/MarketTable";
import { useMarkets } from "../hooks/useMarkets";
import { useMarketOverview } from "../hooks/useMarketOverview";
import { useSparklines } from "../hooks/useSparklines";

import {
  formatChange,
  formatCompact,
  formatNumber,
} from "../../../utils/format";

type FilterType = "all" | "positive" | "negative";

const filters: {
  id: FilterType;
  label: string;
}[] = [
  { id: "all", label: "همه بازارها" },
  { id: "positive", label: "بازارهای مثبت" },
  { id: "negative", label: "بازارهای منفی" },
];

/** حداکثر بازارهایی که نمودارک برایشان دریافت می‌شود */
const SPARKLINE_LIMIT = 12;

export default function MarketsPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] =
    useState<FilterType>("all");

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    dataUpdatedAt,
  } = useMarkets();

  const overviewQuery = useMarketOverview();
  const overview = overviewQuery.data;

  const markets = data?.markets ?? [];

  const filteredMarkets = useMemo(() => {
    const normalized = search
      .trim()
      .toLowerCase();

    return markets.filter((market) => {
      const searchText = [
        market.symbol,
        market.baseAsset,
        market.quoteAsset,
        market.name,
        market.marketName,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        searchText.includes(normalized);

      const matchesFilter =
        filter === "all" ||
        (filter === "positive" &&
          market.change24h > 0) ||
        (filter === "negative" &&
          market.change24h < 0);

      return matchesSearch && matchesFilter;
    });
  }, [markets, search, filter]);

  const sparkSymbols = useMemo(
    () =>
      filteredMarkets
        .slice(0, SPARKLINE_LIMIT)
        .map((market) => market.symbol),
    [filteredMarkets],
  );

  const sparkQuery = useSparklines(sparkSymbols, "60");
  const sparklines = sparkQuery.data?.sparklines ?? {};

  const lastUpdated = dataUpdatedAt
    ? new Intl.DateTimeFormat("fa-IR", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(dataUpdatedAt)
    : "—";

  async function handleRefresh() {
    try {
      await refetch();
      toast.success(
        "درخواست به‌روزرسانی بازار ارسال شد.",
      );
    } catch {
      toast.error("به‌روزرسانی بازار ناموفق بود.");
    }
  }

  const sentimentUp = (overview?.sentiment ?? 0) >= 0;

  return (
    <div className="module-page">
      <PageHeading
        eyebrow="LIVE MARKET / بازار زنده"
        title="بازارهای رمزارزی"
        description="قیمت‌ها، تغییرات و حجم بازار تومانی را از داده‌های عمومی والکس دنبال کنید و برای تحلیل هر دارایی وارد ترمینال معاملات شوید."
        action={
          <span
            className={`market-live-badge ${
              isError ? "market-error" : ""
            }`}
          >
            {isError ? (
              <WifiOff size={14} />
            ) : (
              <Wifi size={14} />
            )}

            {isError
              ? "عدم اتصال"
              : "داده عمومی والکس"}
          </span>
        }
      />

      <section className="market-overview-strip">
        <div className="market-overview-item">
          <span>حجم معاملات ۲۴ ساعته</span>
          <strong>
            {overview
              ? `${formatCompact(
                  overview.totals.quoteVolume24h,
                )} تومان`
              : "—"}
          </strong>
        </div>

        <div className="market-overview-item">
          <span>بازارهای فعال</span>
          <strong>
            {overview
              ? formatNumber(
                  overview.totals.activeMarkets,
                )
              : "—"}
          </strong>
        </div>

        <div className="market-overview-item">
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

        <div className="market-overview-breadth">
          {overview ? (
            <PressureBar
              compact
              buyValue={overview.breadth.gainers}
              sellValue={overview.breadth.losers}
              buyLabel="صعودی"
              sellLabel="نزولی"
            />
          ) : (
            <span className="market-overview-loading">
              در حال دریافت وضعیت بازار...
            </span>
          )}
        </div>

        <Link
          to="/dashboard"
          className="market-overview-link"
        >
          <Gauge size={15} />
          داشبورد تحلیلی
          <ArrowLeft size={14} />
        </Link>
      </section>

      <section className="section-card market-directory">
        <div className="live-market-toolbar">
          <div className="market-search">
            <Search size={17} />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="جست‌وجوی نام، نماد یا جفت‌ارز..."
              aria-label="جست‌وجوی بازار"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="پاک کردن"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <button
            className="market-refresh"
            type="button"
            onClick={handleRefresh}
            disabled={isFetching}
          >
            <RefreshCw
              size={15}
              className={isFetching ? "refresh-spin" : ""}
            />

            به‌روزرسانی
          </button>
        </div>

        <div className="market-filters">
          {filters.map((item) => (
            <button
              type="button"
              key={item.id}
              className={
                filter === item.id
                  ? "filter-active"
                  : ""
              }
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="market-result-summary">
          <span>
            {isLoading
              ? "در حال دریافت بازارها..."
              : `${filteredMarkets.length.toLocaleString(
                  "fa-IR",
                )} بازار`}
          </span>

          <span>
            آخرین دریافت: {lastUpdated}
          </span>
        </div>

        {isLoading ? (
          <div className="market-state">
            <RefreshCw
              className="refresh-spin"
              size={23}
            />
            <strong>در حال دریافت داده‌های بازار</strong>
            <span>
              در حال ارتباط با سرور VEXORA و والکس
            </span>
          </div>
        ) : isError ? (
          <div className="market-state market-state-error">
            <WifiOff size={25} />

            <strong>
              دریافت اطلاعات بازار ناموفق بود
            </strong>

            <span>
              {error instanceof Error
                ? error.message
                : "ارتباط با API برقرار نشد."}
            </span>

            <button
              className="market-retry"
              onClick={handleRefresh}
              type="button"
            >
              تلاش مجدد
            </button>
          </div>
        ) : filteredMarkets.length > 0 ? (
          <MarketTable
            markets={filteredMarkets}
            sparklines={sparklines}
          />
        ) : (
          <div className="market-state">
            <Search size={23} />

            <strong>
              بازاری با این مشخصات پیدا نشد.
            </strong>

            <span>
              عبارت جست‌وجو یا فیلتر را تغییر بده.
            </span>
          </div>
        )}

        <div className="market-footnote">
          منبع داده: API عمومی والکس · جفت‌ارزهای تومانی ·
          بروزرسانی دوره‌ای هر ۳۰ ثانیه · روی هر بازار بزنید تا
          نمودار و عمق آن را در ترمینال ببینید.
        </div>
      </section>
    </div>
  );
}

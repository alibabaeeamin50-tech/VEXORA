import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowDownUp,
  RefreshCw,
  TrendingUp,
} from "lucide-react";

import PageHeading from "../../../components/ui/PageHeading";

import { useMarkets } from "../../markets/hooks/useMarkets";

import {
  useMarketCandles,
  useMarketDepth,
  useRecentTrades,
} from "../hooks/useTradingMarketData";

import MarketChart from "../components/MarketChart";
import MarketDepthPanel from "../components/MarketDepthPanel";
import MarketStatsPanel from "../components/MarketStatsPanel";
import OrderBook from "../components/OrderBook";
import RecentTrades from "../components/RecentTrades";
import OrderEntry from "../components/OrderEntry";

import {
  DEFAULT_SYMBOL,
} from "../constants";

import type { CandleResolution } from "../../../types/marketDetails";
import {
  formatChange,
  formatPrice,
} from "../../../utils/format";

export default function TradingPage() {
  const marketsQuery = useMarkets();
  const markets = marketsQuery.data?.markets ?? [];

  const [searchParams, setSearchParams] =
    useSearchParams();

  const requestedSymbol = (
    searchParams.get("symbol") || DEFAULT_SYMBOL
  ).toUpperCase();

  const [symbol, setSymbol] = useState(requestedSymbol);

  const [resolution, setResolution] =
    useState<CandleResolution>("60");

  // همگام‌سازی با پارامتر آدرس (/trade?symbol=ETHTMN)
  useEffect(() => {
    setSymbol(requestedSymbol);
  }, [requestedSymbol]);

  const selectedMarket =
    markets.find(
      (market) => market.symbol === symbol,
    ) ?? markets[0];

  useEffect(() => {
    if (!markets.length) return;

    const exists = markets.some(
      (market) => market.symbol === symbol,
    );

    if (!exists) {
      const bitcoin = markets.find(
        (market) => market.symbol === DEFAULT_SYMBOL,
      );

      setSymbol(bitcoin?.symbol ?? markets[0].symbol);
    }
  }, [markets, symbol]);

  function selectMarket(nextSymbol: string) {
    setSymbol(nextSymbol);
    setSearchParams({ symbol: nextSymbol }, { replace: true });
  }

  const activeSymbol = selectedMarket?.symbol ?? "";

  const depthQuery = useMarketDepth(activeSymbol);
  const tradesQuery = useRecentTrades(activeSymbol);
  const candlesQuery = useMarketCandles(
    activeSymbol,
    resolution,
  );

  const changeValue = selectedMarket?.change24h ?? 0;
  const isUp = changeValue >= 0;

  return (
    <div className="trading-page">
      <PageHeading
        eyebrow="SPOT TRADING / بازار اسپات"
        title="ترمینال معاملات"
        description="نمودار شمعی با نشانگرهای تکنیکال، عمق بازار، دفتر سفارش و آمار لحظه‌ای جفت‌ارز را در یک نما دنبال کنید."
        action={
          <span className="terminal-live-status">
            <span />
            داده عمومی والکس
          </span>
        }
      />

      {marketsQuery.isError ? (
        <div className="terminal-market-error">
          دریافت بازارها ناموفق بود. اتصال سرور را بررسی کنید.
        </div>
      ) : null}

      <section className="terminal-market-header">
        <div className="terminal-market-selector">
          <div className="terminal-market-mark">
            {selectedMarket?.baseAsset?.slice(0, 1) ?? "?"}
          </div>

          <div className="terminal-pair-info">
            <strong>
              {selectedMarket?.baseAsset ?? "بازار"}
              <span>/</span>
              {selectedMarket?.quoteAsset ?? "TMN"}
            </strong>

            <small>
              {selectedMarket?.name ?? "انتخاب جفت‌ارز"}
            </small>
          </div>

          <select
            aria-label="انتخاب جفت‌ارز"
            value={selectedMarket?.symbol ?? ""}
            onChange={(event) =>
              selectMarket(event.target.value)
            }
            disabled={markets.length === 0}
          >
            {markets.map((market) => (
              <option
                key={market.symbol}
                value={market.symbol}
              >
                {market.symbol}
              </option>
            ))}
          </select>
        </div>

        <div className="terminal-price-summary">
          <span>آخرین قیمت</span>

          <strong>
            {selectedMarket
              ? formatPrice(selectedMarket.lastPrice)
              : "—"}
            <small> تومان</small>
          </strong>
        </div>

        <div className="terminal-change-summary">
          <span>تغییر ۲۴ ساعت</span>

          <strong
            className={isUp ? "text-up" : "text-down"}
          >
            {selectedMarket
              ? formatChange(changeValue)
              : "—"}
          </strong>
        </div>

        <button
          className="terminal-refresh-button"
          type="button"
          onClick={() => {
            void Promise.all([
              marketsQuery.refetch(),
              depthQuery.refetch(),
              tradesQuery.refetch(),
              candlesQuery.refetch(),
            ]);
          }}
        >
          <RefreshCw size={15} />
          تازه‌سازی
        </button>
      </section>

      {selectedMarket ? (
        <div className="terminal-workspace">
          <div className="terminal-main-column">
            <MarketChart
              candles={candlesQuery.data?.candles ?? []}
              loading={candlesQuery.isLoading}
              error={candlesQuery.isError}
              resolution={resolution}
              onResolutionChange={setResolution}
            />

            <div className="terminal-secondary-grid">
              <MarketDepthPanel
                bids={depthQuery.data?.bids ?? []}
                asks={depthQuery.data?.asks ?? []}
                loading={depthQuery.isLoading}
                error={depthQuery.isError}
              />

              <MarketStatsPanel market={selectedMarket} />
            </div>

            <RecentTrades
              trades={tradesQuery.data?.trades ?? []}
              loading={tradesQuery.isLoading}
              error={tradesQuery.isError}
            />
          </div>

          <div className="terminal-side-column">
            <OrderBook
              asks={depthQuery.data?.asks ?? []}
              bids={depthQuery.data?.bids ?? []}
              loading={depthQuery.isLoading}
              error={depthQuery.isError}
            />

            <OrderEntry market={selectedMarket} />

            <div className="terminal-info-card">
              <TrendingUp size={17} />

              <div>
                <strong>منبع اطلاعات بازار</strong>
                <span>والکس · داده عمومی بازار</span>
              </div>

              <ArrowDownUp size={16} />
            </div>
          </div>
        </div>
      ) : (
        <section className="terminal-loading">
          <RefreshCw size={22} />
          در حال دریافت فهرست بازارها...
        </section>
      )}

      <div className="terminal-disclaimer">
        قیمت‌ها، نمودارها و دفتر سفارش از منبع عمومی والکس دریافت
        می‌شوند. نشانگرهای تکنیکال روی داده تاریخی محاسبه شده‌اند و
        پیش‌نمایش سفارش در VEXORA صرفاً محاسباتی است.
      </div>
    </div>
  );
}

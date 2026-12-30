import { useMemo } from "react";

import { useAuth } from "../../auth/hooks/useAuth";
import { useMarkets } from "../../markets/hooks/useMarkets";
import { useMarketOverview } from "../../markets/hooks/useMarketOverview";
import { useSparklines } from "../../markets/hooks/useSparklines";

import FeaturesSection from "../components/FeaturesSection";
import HeroSection from "../components/HeroSection";
import LandingFooter from "../components/LandingFooter";
import LandingHeader from "../components/LandingHeader";
import LiveMarketsSection from "../components/LiveMarketsSection";
import MarketTicker from "../components/MarketTicker";
import MoversSection from "../components/MoversSection";

const FEATURED_SYMBOL = "BTCTMN";
const PREVIEW_SIZE = 6;
const MAX_SPARK_SYMBOLS = 12;

export default function LandingPage() {
  const { user } = useAuth();

  const marketsQuery = useMarkets();
  const overviewQuery = useMarketOverview();

  const markets = marketsQuery.data?.markets ?? [];
  const overview = overviewQuery.data;

  const featured = useMemo(
    () =>
      markets.find(
        (market) =>
          market.symbol === FEATURED_SYMBOL,
      ) ?? markets[0],
    [markets],
  );

  const previewSymbols = useMemo(
    () =>
      [...markets]
        .sort(
          (a, b) =>
            Number(b.quoteVolume24h) -
            Number(a.quoteVolume24h),
        )
        .slice(0, PREVIEW_SIZE)
        .map((market) => market.symbol),
    [markets],
  );

  const moverSymbols = useMemo(
    () =>
      [
        ...(overview?.topGainers ?? []),
        ...(overview?.topLosers ?? []),
      ]
        .map((mover) => mover.symbol)
        .slice(0, MAX_SPARK_SYMBOLS),
    [overview],
  );

  const heroSymbols = useMemo(() => {
    const symbols = new Set<string>(previewSymbols);

    if (featured) symbols.add(featured.symbol);

    return [...symbols].slice(0, MAX_SPARK_SYMBOLS);
  }, [previewSymbols, featured]);

  const heroSparkQuery = useSparklines(
    heroSymbols,
    "60",
  );
  const moverSparkQuery = useSparklines(
    moverSymbols,
    "60",
  );

  const sparklines = useMemo(
    () => ({
      ...(heroSparkQuery.data?.sparklines ?? {}),
      ...(moverSparkQuery.data?.sparklines ?? {}),
    }),
    [heroSparkQuery.data, moverSparkQuery.data],
  );

  return (
    <div className="landing">
      <LandingHeader />

      <main>
        <HeroSection
          overview={overview}
          loading={overviewQuery.isLoading}
          featured={featured}
          featuredPoints={
            featured
              ? sparklines[featured.symbol]?.points ?? []
              : []
          }
          isAuthenticated={Boolean(user)}
        />

        <MarketTicker
          markets={markets}
          loading={marketsQuery.isLoading}
        />

        <MoversSection
          overview={overview}
          sparklines={sparklines}
          loading={overviewQuery.isLoading}
        />

        <LiveMarketsSection
          markets={markets}
          sparklines={sparklines}
          loading={marketsQuery.isLoading}
        />

        <FeaturesSection
          isAuthenticated={Boolean(user)}
        />
      </main>

      <LandingFooter />
    </div>
  );
}

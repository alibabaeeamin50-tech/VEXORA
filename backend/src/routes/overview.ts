import { Hono } from "hono";

import {
  fetchMarketSnapshots,
  toNumber,
  type MarketSnapshot,
} from "../lib/wallex";

type Bindings = {
  ENVIRONMENT: string;
  FRONTEND_ORIGINS: string;
};

export interface MarketMover {
  symbol: string;
  name: string;
  baseAsset: string;
  lastPrice: string;
  change24h: number;
  quoteVolume24h: string;
  high24h: string;
  low24h: string;
}

export interface VolumeSlice {
  symbol: string;
  name: string;
  baseAsset: string;
  quoteVolume24h: number;
  share: number;
}

function toMover(market: MarketSnapshot): MarketMover {
  return {
    symbol: market.symbol,
    name: market.name,
    baseAsset: market.baseAsset,
    lastPrice: market.lastPrice,
    change24h: market.change24h,
    quoteVolume24h: market.quoteVolume24h,
    high24h: market.high24h,
    low24h: market.low24h,
  };
}

function round(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function buildOverview(markets: MarketSnapshot[]) {
  const tmq = markets.filter(
    (market) => market.quoteAsset.toUpperCase() === "TMN",
  );

  const priced = tmq.filter(
    (market) => toNumber(market.lastPrice) > 0,
  );

  const active = priced.filter(
    (market) => toNumber(market.quoteVolume24h) > 0,
  );

  const totalQuoteVolume = active.reduce(
    (sum, market) => sum + toNumber(market.quoteVolume24h),
    0,
  );

  const gainers = priced.filter(
    (market) => market.change24h > 0,
  ).length;

  const losers = priced.filter(
    (market) => market.change24h < 0,
  ).length;

  const flat = priced.length - gainers - losers;

  let weightedChange = 0;

  for (const market of active) {
    weightedChange +=
      market.change24h * toNumber(market.quoteVolume24h);
  }

  const sentiment =
    totalQuoteVolume > 0
      ? round(weightedChange / totalQuoteVolume)
      : 0;

  const movers = [...active].sort(
    (a, b) => b.change24h - a.change24h,
  );

  const topGainers = movers.slice(0, 6).map(toMover);

  const topLosers = [...movers]
    .reverse()
    .slice(0, 6)
    .map(toMover);

  const traded = [...active]
    .sort(
      (a, b) =>
        toNumber(b.quoteVolume24h) -
        toNumber(a.quoteVolume24h),
    )
    .slice(0, 8);

  const toSlice = (market: MarketSnapshot): VolumeSlice => ({
    symbol: market.symbol,
    name: market.name,
    baseAsset: market.baseAsset,
    quoteVolume24h: toNumber(market.quoteVolume24h),
    share:
      totalQuoteVolume > 0
        ? round(
            (toNumber(market.quoteVolume24h) /
              totalQuoteVolume) *
              100,
            2,
          )
        : 0,
  });

  const mostTraded = traded.map(toSlice);

  const dominanceSlices = mostTraded.slice(0, 6);

  const coveredShare = dominanceSlices.reduce(
    (sum, slice) => sum + slice.share,
    0,
  );

  return {
    totals: {
      markets: tmq.length,
      activeMarkets: active.length,
      quoteVolume24h: Math.round(totalQuoteVolume),
    },
    breadth: {
      gainers,
      losers,
      flat,
      total: priced.length,
    },
    sentiment,
    best: movers.length > 0 ? toMover(movers[0]) : null,
    worst:
      movers.length > 0
        ? toMover(movers[movers.length - 1])
        : null,
    topGainers,
    topLosers,
    mostTraded,
    dominance: {
      slices: dominanceSlices,
      otherShare: round(Math.max(0, 100 - coveredShare)),
    },
  };
}

const overview = new Hono<{ Bindings: Bindings }>();

/** GET /api/overview — aggregated market stats for dashboard & landing. */
overview.get("/overview", async (context) => {
  const markets = await fetchMarketSnapshots();

  const payload = buildOverview(markets);

  context.header(
    "Cache-Control",
    "public, max-age=10, s-maxage=15",
  );

  return context.json({
    success: true,
    source: "Wallex",
    fetchedAt: new Date().toISOString(),
    ...payload,
  });
});

export default overview;

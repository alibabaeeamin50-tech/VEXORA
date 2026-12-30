import { Hono } from "hono";

import {
  ALLOWED_RESOLUTIONS,
  MAX_CANDLE_RANGE_SECONDS,
  RESOLUTION_RANGES,
  type Resolution,
} from "../constants";

import {
  fetchCandles,
  fetchDepth,
  fetchMarketBySymbol,
  fetchMarketSnapshots,
  fetchRecentTrades,
  isAllowedResolution,
  toNumber,
  validateSymbol,
  type TimeRange,
} from "../lib/wallex";

type Bindings = {
  ENVIRONMENT: string;
  FRONTEND_ORIGINS: string;
};

const markets = new Hono<{ Bindings: Bindings }>();

function invalidSymbolResponse(): {
  success: false;
  message: string;
} {
  return {
    success: false,
    message: "Invalid market symbol",
  };
}

/** GET /api/markets — full live market list (TMN by default). */
markets.get("/markets", async (context) => {
  const quote = (
    context.req.query("quote") || "TMN"
  ).toUpperCase();

  const search = (
    context.req.query("search") || ""
  )
    .trim()
    .toLowerCase();

  const snapshots = await fetchMarketSnapshots();

  const result = snapshots
    .filter(
      (market) =>
        quote === "ALL" ||
        market.quoteAsset.toUpperCase() === quote,
    )
    .filter((market) => {
      if (!search) return true;

      const haystack = [
        market.symbol,
        market.baseAsset,
        market.quoteAsset,
        market.name,
        market.marketName,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(search);
    })
    .sort(
      (a, b) =>
        toNumber(b.quoteVolume24h) -
        toNumber(a.quoteVolume24h),
    );

  context.header(
    "Cache-Control",
    "public, max-age=10, s-maxage=15",
  );

  return context.json({
    success: true,
    source: "Wallex",
    quote,
    count: result.length,
    fetchedAt: new Date().toISOString(),
    markets: result,
  });
});

/** GET /api/markets/:symbol — single market snapshot. */
markets.get("/markets/:symbol", async (context) => {
  const symbol = context.req.param("symbol").toUpperCase();

  if (!validateSymbol(symbol)) {
    return context.json(invalidSymbolResponse(), 400);
  }

  const market = await fetchMarketBySymbol(symbol);

  if (!market) {
    return context.json(
      {
        success: false,
        message: "Market not found",
      },
      404,
    );
  }

  return context.json({
    success: true,
    source: "Wallex",
    fetchedAt: new Date().toISOString(),
    market,
  });
});

/** GET /api/markets/:symbol/depth — order book. */
markets.get("/markets/:symbol/depth", async (context) => {
  const symbol = context.req.param("symbol").toUpperCase();

  if (!validateSymbol(symbol)) {
    return context.json(invalidSymbolResponse(), 400);
  }

  const depth = await fetchDepth(symbol);

  return context.json({
    success: true,
    symbol,
    asks: depth.asks,
    bids: depth.bids,
    fetchedAt: new Date().toISOString(),
  });
});

/** GET /api/markets/:symbol/trades — latest trades. */
markets.get("/markets/:symbol/trades", async (context) => {
  const symbol = context.req.param("symbol").toUpperCase();

  if (!validateSymbol(symbol)) {
    return context.json(invalidSymbolResponse(), 400);
  }

  const trades = await fetchRecentTrades(symbol);

  return context.json({
    success: true,
    symbol,
    trades,
    fetchedAt: new Date().toISOString(),
  });
});

function readTimeRange(
  context: {
    req: { query: (name: string) => string | undefined };
  },
  resolution: Resolution,
  now: number,
): TimeRange | null {
  const rawFrom = context.req.query("from");
  const rawTo = context.req.query("to");

  if (!rawFrom && !rawTo) return null;

  const from = Number(
    rawFrom ?? now - RESOLUTION_RANGES[resolution],
  );

  const to = Number(rawTo ?? now);

  const isValid =
    Number.isSafeInteger(from) &&
    Number.isSafeInteger(to) &&
    from > 0 &&
    to > from &&
    to <= now + 60 &&
    to - from <= MAX_CANDLE_RANGE_SECONDS;

  return isValid ? { from, to } : null;
}

/**
 * GET /api/markets/:symbol/candles
 * Optional: ?resolution=1|60|180|360|720|1D&from=&to=
 */
markets.get("/markets/:symbol/candles", async (context) => {
  const symbol = context.req.param("symbol").toUpperCase();

  if (!validateSymbol(symbol)) {
    return context.json(invalidSymbolResponse(), 400);
  }

  const resolution =
    context.req.query("resolution") || "60";

  if (!isAllowedResolution(resolution)) {
    return context.json(
      {
        success: false,
        message: "Unsupported candle resolution",
        allowed: ALLOWED_RESOLUTIONS,
      },
      400,
    );
  }

  const now = Math.floor(Date.now() / 1000);

  const rawRange = readTimeRange(
    context,
    resolution,
    now,
  );

  const hasExplicitRange =
    Boolean(context.req.query("from")) ||
    Boolean(context.req.query("to"));

  if (hasExplicitRange && !rawRange) {
    return context.json(
      { success: false, message: "Invalid candle time range" },
      400,
    );
  }

  const candles = await fetchCandles(
    symbol,
    resolution,
    rawRange ?? undefined,
  );

  return context.json({
    success: true,
    symbol,
    resolution,
    status: "ok",
    count: candles.length,
    candles,
    fetchedAt: new Date().toISOString(),
  });
});

export default markets;

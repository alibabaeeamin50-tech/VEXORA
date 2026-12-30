import {
  ALLOWED_RESOLUTIONS,
  CANDLE_CACHE_TTL_MS,
  MARKET_CACHE_TTL_MS,
  RESOLUTION_RANGES,
  WALLEX_API,
  type Resolution,
} from "../constants";

export interface MarketSnapshot {
  symbol: string;
  baseAsset: string;
  quoteAsset: string;

  name: string;
  marketName: string;
  quoteName: string;

  lastPrice: string;
  bidPrice: string;
  askPrice: string;

  change24h: number;

  volume24h: string;
  quoteVolume24h: string;

  high24h: string;
  low24h: string;

  lastTradeSide: string;
  bidCount: number;
  askCount: number;
}

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface DepthSnapshot {
  asks: unknown[];
  bids: unknown[];
}

export interface TimeRange {
  from: number;
  to: number;
}

type WallexMarketRaw = {
  symbol?: string;
  baseAsset?: string;
  quoteAsset?: string;
  faName?: string;
  faBaseAsset?: string;
  faQuoteAsset?: string;
  stats?: Record<string, unknown>;
};

type WallexMarketsEnvelope = {
  success?: boolean;
  message?: string;
  result?: {
    symbols?: Record<string, WallexMarketRaw>;
  };
};

type WallexUdfEnvelope = {
  s?: string;
  t?: number[];
  o?: Array<string | number>;
  h?: Array<string | number>;
  l?: Array<string | number>;
  c?: Array<string | number>;
  v?: Array<string | number>;
};

type WallexDepthEnvelope = {
  success?: boolean;
  result?: {
    ask?: unknown[];
    bid?: unknown[];
  };
};

type WallexTradesEnvelope = {
  success?: boolean;
  result?: {
    latestTrades?: unknown[];
  };
};

export function toText(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value);
}

export function toNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function validateSymbol(symbol: string): boolean {
  return /^[A-Z0-9]{3,20}$/.test(symbol);
}

export function isAllowedResolution(
  value: string,
): value is Resolution {
  return (ALLOWED_RESOLUTIONS as readonly string[]).includes(
    value,
  );
}

async function fetchWallex<T>(path: string): Promise<T> {
  const response = await fetch(`${WALLEX_API}${path}`, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Wallex API returned HTTP ${response.status}`,
    );
  }

  return (await response.json()) as T;
}

/* ------------------------------------------------------------------ */
/* Small per-isolate cache so overview, markets and sparks share work */
/* ------------------------------------------------------------------ */

interface CacheEntry {
  expiresAt: number;
  value: unknown;
}

const cache = new Map<string, CacheEntry>();

export async function withCache<T>(
  key: string,
  ttlMs: number,
  loader: () => Promise<T>,
): Promise<T> {
  const now = Date.now();
  const hit = cache.get(key);

  if (hit && hit.expiresAt > now) {
    return hit.value as T;
  }

  const value = await loader();

  cache.set(key, {
    expiresAt: now + ttlMs,
    value,
  });

  if (cache.size > 250) {
    for (const [entryKey, entry] of cache) {
      if (entry.expiresAt <= now) cache.delete(entryKey);
    }
  }

  return value;
}

/* ------------------------------------------------------------------ */
/* Markets                                                            */
/* ------------------------------------------------------------------ */

function normalizeMarket(
  raw: WallexMarketRaw,
): MarketSnapshot {
  const stats = raw.stats ?? {};

  return {
    symbol: toText(raw.symbol),
    baseAsset: toText(raw.baseAsset),
    quoteAsset: toText(raw.quoteAsset),

    name: toText(raw.faBaseAsset || raw.baseAsset),
    marketName: toText(raw.faName),
    quoteName: toText(raw.faQuoteAsset || raw.quoteAsset),

    lastPrice: toText(stats.lastPrice),
    bidPrice: toText(stats.bidPrice),
    askPrice: toText(stats.askPrice),

    change24h: toNumber(stats["24h_ch"]),

    volume24h: toText(stats["24h_volume"]),
    quoteVolume24h: toText(stats["24h_quoteVolume"]),

    high24h: toText(stats["24h_highPrice"]),
    low24h: toText(stats["24h_lowPrice"]),

    lastTradeSide: toText(stats.lastTradeSide),

    bidCount: toNumber(stats.bidCount),
    askCount: toNumber(stats.askCount),
  };
}

export async function fetchMarketSnapshots(): Promise<
  MarketSnapshot[]
> {
  return withCache(
    "wallex:markets",
    MARKET_CACHE_TTL_MS,
    async () => {
      const envelope =
        await fetchWallex<WallexMarketsEnvelope>("/v1/markets");

      if (
        !envelope.success ||
        !envelope.result?.symbols
      ) {
        throw new Error(
          envelope.message ||
            "Invalid Wallex market response",
        );
      }

      return Object.values(envelope.result.symbols).map(
        normalizeMarket,
      );
    },
  );
}

export async function fetchMarketBySymbol(
  symbol: string,
): Promise<MarketSnapshot | null> {
  const markets = await fetchMarketSnapshots();

  return (
    markets.find(
      (market) =>
        market.symbol.toUpperCase() === symbol.toUpperCase(),
    ) ?? null
  );
}

/* ------------------------------------------------------------------ */
/* Order book + recent trades                                         */
/* ------------------------------------------------------------------ */

export async function fetchDepth(
  symbol: string,
): Promise<DepthSnapshot> {
  return withCache(`wallex:depth:${symbol}`, 3_000, async () => {
    const envelope =
      await fetchWallex<WallexDepthEnvelope>(
        `/v1/depth?symbol=${encodeURIComponent(symbol)}`,
      );

    return {
      asks: envelope.result?.ask ?? [],
      bids: envelope.result?.bid ?? [],
    };
  });
}

export async function fetchRecentTrades(
  symbol: string,
): Promise<unknown[]> {
  return withCache(
    `wallex:trades:${symbol}`,
    3_000,
    async () => {
      const envelope =
        await fetchWallex<WallexTradesEnvelope>(
          `/v1/trades?symbol=${encodeURIComponent(symbol)}`,
        );

      return envelope.result?.latestTrades ?? [];
    },
  );
}

/* ------------------------------------------------------------------ */
/* Candles (UDF history)                                              */
/* ------------------------------------------------------------------ */

function parseCandles(
  envelope: WallexUdfEnvelope,
): Candle[] {
  if (envelope.s !== "ok") return [];

  return (envelope.t ?? []).map((time, index) => ({
    time,
    open: toNumber(envelope.o?.[index]),
    high: toNumber(envelope.h?.[index]),
    low: toNumber(envelope.l?.[index]),
    close: toNumber(envelope.c?.[index]),
    volume: toNumber(envelope.v?.[index]),
  }));
}

export async function fetchCandles(
  symbol: string,
  resolution: Resolution,
  range?: TimeRange,
): Promise<Candle[]> {
  const load = async (from: number, to: number) => {
    const params = new URLSearchParams({
      symbol,
      resolution,
      from: String(from),
      to: String(to),
    });

    const envelope = await fetchWallex<WallexUdfEnvelope>(
      `/v1/udf/history?${params.toString()}`,
    );

    return parseCandles(envelope);
  };

  if (range) {
    return load(range.from, range.to);
  }

  return withCache(
    `wallex:candles:${symbol}:${resolution}`,
    CANDLE_CACHE_TTL_MS,
    async () => {
      const now = Math.floor(Date.now() / 1000);

      return load(
        now - RESOLUTION_RANGES[resolution],
        now,
      );
    },
  );
}

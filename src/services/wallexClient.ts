/**
 * کلاینت مستقیم Wallex برای فرانت‌اند
 * چون Wallex IP های خارجی (Cloudflare) را بلاک می‌کند،
 * فرانت‌اند مستقیم با API والکس ارتباط برقرار می‌کند.
 */

const WALLEX_BASE = "https://api.wallex.ir";

export interface WallexMarket {
  symbol: string;
  baseAsset: string;
  quoteAsset: string;
  faName: string;
  faBaseAsset: string;
  faQuoteAsset: string;
  stats: {
    lastPrice: string;
    bidPrice: string;
    askPrice: string;
    "24h_ch": number;
    "24h_volume": string;
    "24h_quoteVolume": string;
    "24h_highPrice": string;
    "24h_lowPrice": string;
    lastTradeSide: string;
    bidCount: number;
    askCount: number;
  };
}

export interface WallexMarketsResponse {
  success: boolean;
  message: string;
  result: {
    symbols: Record<string, WallexMarket>;
  };
}

export interface WallexUdfResponse {
  s: string;
  t: number[];
  o: number[];
  h: number[];
  l: number[];
  c: number[];
  v: number[];
}

async function wallexGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${WALLEX_BASE}${path}`, {
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Wallex API خطا داد: HTTP ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function getWallexMarkets(signal?: AbortSignal): Promise<WallexMarket[]> {
  const data = await wallexGet<WallexMarketsResponse>("/v1/markets", signal);

  if (!data.success || !data.result?.symbols) {
    throw new Error("پاسخ Wallex معتبر نیست.");
  }

  return Object.values(data.result.symbols);
}

export async function getWallexCandles(
  symbol: string,
  resolution: string,
  from: number,
  to: number,
  signal?: AbortSignal,
): Promise<WallexUdfResponse> {
  const params = new URLSearchParams({ symbol, resolution, from: String(from), to: String(to) });
  return wallexGet<WallexUdfResponse>(`/v1/udf/history?${params}`, signal);
}

export async function getWallexDepth(symbol: string, signal?: AbortSignal) {
  return wallexGet<{ success: boolean; result: { ask: unknown[]; bid: unknown[] } }>(
    `/v1/depth?symbol=${encodeURIComponent(symbol)}`,
    signal,
  );
}

export async function getWallexTrades(symbol: string, signal?: AbortSignal) {
  return wallexGet<{ success: boolean; result: { latestTrades: unknown[] } }>(
    `/v1/trades?symbol=${encodeURIComponent(symbol)}`,
    signal,
  );
}

import type {
  Candle,
  CandleResolution,
  CandlesResponse,
  MarketDepthResponse,
  RecentTradesResponse,
} from "../types/marketDetails";

import { getJson } from "./apiClient";

function ensureSuccess<T extends { success: boolean }>(
  data: T,
  fallback: string,
): T {
  if (!data.success) {
    throw new Error(fallback);
  }

  return data;
}

export async function fetchMarketDepth(
  symbol: string,
  signal?: AbortSignal,
): Promise<MarketDepthResponse> {
  const data = await getJson<MarketDepthResponse>(
    `/api/markets/${encodeURIComponent(symbol)}/depth`,
    signal,
  );

  return ensureSuccess(
    data,
    "دفتر سفارش دریافتی معتبر نیست.",
  );
}

export async function fetchRecentTrades(
  symbol: string,
  signal?: AbortSignal,
): Promise<RecentTradesResponse> {
  const data = await getJson<RecentTradesResponse>(
    `/api/markets/${encodeURIComponent(symbol)}/trades`,
    signal,
  );

  return ensureSuccess(
    data,
    "اطلاعات معاملات دریافتی معتبر نیست.",
  );
}

export async function fetchMarketCandles(
  symbol: string,
  resolution: CandleResolution,
  signal?: AbortSignal,
): Promise<CandlesResponse> {
  const params = new URLSearchParams({ resolution });

  const data = await getJson<CandlesResponse>(
    `/api/markets/${encodeURIComponent(symbol)}/candles?${params.toString()}`,
    signal,
  );

  ensureSuccess(
    data,
    "اطلاعات نمودار دریافتی معتبر نیست.",
  );

  const candles: Candle[] = data.candles
    .filter(
      (candle) =>
        Number.isFinite(candle.time) &&
        Number.isFinite(candle.open) &&
        Number.isFinite(candle.high) &&
        Number.isFinite(candle.low) &&
        Number.isFinite(candle.close),
    )
    .sort((a, b) => a.time - b.time);

  return {
    ...data,
    candles,
  };
}

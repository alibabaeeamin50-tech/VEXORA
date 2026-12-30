import type { Candle, CandleResolution, CandlesResponse, MarketDepthResponse, RecentTradesResponse } from "../types/marketDetails";
import { getJson } from "./apiClient";

export async function fetchMarketDepth(symbol: string, signal?: AbortSignal): Promise<MarketDepthResponse> {
  const data = await getJson<MarketDepthResponse>(`/api/markets/${encodeURIComponent(symbol)}/depth`, signal);
  if (!data.success) throw new Error("دفتر سفارش دریافتی معتبر نیست.");
  return data;
}

export async function fetchRecentTrades(symbol: string, signal?: AbortSignal): Promise<RecentTradesResponse> {
  const data = await getJson<RecentTradesResponse>(`/api/markets/${encodeURIComponent(symbol)}/trades`, signal);
  if (!data.success) throw new Error("اطلاعات معاملات دریافتی معتبر نیست.");
  return data;
}

export async function fetchMarketCandles(symbol: string, resolution: CandleResolution, signal?: AbortSignal): Promise<CandlesResponse> {
  const params = new URLSearchParams({ resolution });
  const data = await getJson<CandlesResponse>(`/api/markets/${encodeURIComponent(symbol)}/candles?${params}`, signal);
  if (!data.success) throw new Error("اطلاعات نمودار دریافتی معتبر نیست.");
  const candles: Candle[] = data.candles
    .filter((c) => Number.isFinite(c.time) && Number.isFinite(c.open) && Number.isFinite(c.close))
    .sort((a, b) => a.time - b.time);
  return { ...data, candles };
}

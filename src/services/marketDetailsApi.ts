import type {
  Candle,
  CandleResolution,
  CandlesResponse,
  MarketDepthResponse,
  RecentTradesResponse,
} from "../types/marketDetails";

import {
  getWallexCandles,
  getWallexDepth,
  getWallexTrades,
} from "./wallexClient";

const RESOLUTION_RANGES: Record<string, number> = {
  "1": 12 * 3600,
  "60": 14 * 86400,
  "180": 30 * 86400,
  "360": 45 * 86400,
  "720": 60 * 86400,
  "1D": 120 * 86400,
};

export async function fetchMarketDepth(
  symbol: string,
  signal?: AbortSignal,
): Promise<MarketDepthResponse> {
  const data = await getWallexDepth(symbol, signal);

  const normalize = (entries: unknown[]) =>
    (entries as Array<{ price: string; quantity: number; sum: string }>).map((e) => ({
      price: String(e.price ?? ""),
      quantity: Number(e.quantity ?? 0),
      sum: String(e.sum ?? ""),
    }));

  return {
    success: true,
    symbol,
    asks: normalize(data.result?.ask ?? []),
    bids: normalize(data.result?.bid ?? []),
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchRecentTrades(
  symbol: string,
  signal?: AbortSignal,
): Promise<RecentTradesResponse> {
  const data = await getWallexTrades(symbol, signal);

  const trades = (
    data.result?.latestTrades as Array<{
      symbol?: string;
      quantity?: string;
      price?: string;
      sum?: string;
      isBuyOrder?: boolean;
      timestamp?: string;
    }>
  ) ?? [];

  return {
    success: true,
    symbol,
    trades: trades.map((t) => ({
      symbol: String(t.symbol ?? symbol),
      quantity: String(t.quantity ?? ""),
      price: String(t.price ?? ""),
      sum: String(t.sum ?? ""),
      isBuyOrder: Boolean(t.isBuyOrder),
      timestamp: String(t.timestamp ?? ""),
    })),
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchMarketCandles(
  symbol: string,
  resolution: CandleResolution,
  signal?: AbortSignal,
): Promise<CandlesResponse> {
  const now = Math.floor(Date.now() / 1000);
  const range = RESOLUTION_RANGES[resolution] ?? RESOLUTION_RANGES["60"];

  const data = await getWallexCandles(symbol, resolution, now - range, now, signal);

  const candles: Candle[] = data.s === "ok"
    ? (data.t ?? [])
        .map((time, i) => ({
          time,
          open: Number(data.o?.[i] ?? 0),
          high: Number(data.h?.[i] ?? 0),
          low: Number(data.l?.[i] ?? 0),
          close: Number(data.c?.[i] ?? 0),
          volume: Number(data.v?.[i] ?? 0),
        }))
        .filter(
          (c) =>
            Number.isFinite(c.time) &&
            Number.isFinite(c.open) &&
            Number.isFinite(c.close),
        )
        .sort((a, b) => a.time - b.time)
    : [];

  return {
    success: true,
    symbol,
    resolution,
    status: data.s ?? "no_data",
    count: candles.length,
    candles,
    fetchedAt: new Date().toISOString(),
  };
}

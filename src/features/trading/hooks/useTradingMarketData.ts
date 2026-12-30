
import { useQuery } from "@tanstack/react-query";

import {
  fetchMarketCandles,
  fetchMarketDepth,
  fetchRecentTrades,
} from "../../../services/marketDetailsApi";

import type { CandleResolution } from "../../../types/marketDetails";

export function useMarketDepth(symbol: string) {
  return useQuery({
    queryKey: ["market-depth", symbol],
    queryFn: ({ signal }) =>
      fetchMarketDepth(symbol, signal),
    enabled: Boolean(symbol),
    staleTime: 3_000,
    refetchInterval: 8_000,
    retry: 1,
  });
}

export function useRecentTrades(symbol: string) {
  return useQuery({
    queryKey: ["recent-trades", symbol],
    queryFn: ({ signal }) =>
      fetchRecentTrades(symbol, signal),
    enabled: Boolean(symbol),
    staleTime: 3_000,
    refetchInterval: 8_000,
    retry: 1,
  });
}

export function useMarketCandles(
  symbol: string,
  resolution: CandleResolution,
) {
  return useQuery({
    queryKey: ["market-candles", symbol, resolution],
    queryFn: ({ signal }) =>
      fetchMarketCandles(symbol, resolution, signal),
    enabled: Boolean(symbol),
    staleTime: 30_000,
    refetchInterval: 60_000,
    retry: 1,
  });
}

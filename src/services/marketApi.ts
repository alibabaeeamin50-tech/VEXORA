import type {
  Market,
  MarketResponse,
  MarketsResponse,
} from "../types/market";

import { getJson } from "./apiClient";

export async function fetchMarkets(
  quote = "TMN",
  signal?: AbortSignal,
): Promise<MarketsResponse> {
  const params = new URLSearchParams({ quote });

  const result = await getJson<MarketsResponse>(
    `/api/markets?${params.toString()}`,
    signal,
  );

  if (
    !result.success ||
    !Array.isArray(result.markets)
  ) {
    throw new Error(
      "پاسخ دریافتی از سرویس بازار معتبر نیست.",
    );
  }

  return result;
}

export async function fetchMarket(
  symbol: string,
  signal?: AbortSignal,
): Promise<Market> {
  const result = await getJson<MarketResponse>(
    `/api/markets/${encodeURIComponent(symbol)}`,
    signal,
  );

  if (!result.success || !result.market) {
    throw new Error("اطلاعات این بازار یافت نشد.");
  }

  return result.market;
}

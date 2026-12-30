import type { MarketOverview } from "../types/overview";

import { getJson } from "./apiClient";

export async function fetchMarketOverview(
  signal?: AbortSignal,
): Promise<MarketOverview> {
  const data = await getJson<MarketOverview>(
    "/api/overview",
    signal,
  );

  if (!data.success) {
    throw new Error("آمار کلی بازار معتبر نیست.");
  }

  return data;
}

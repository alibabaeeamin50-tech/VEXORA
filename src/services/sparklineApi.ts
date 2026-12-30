import type { SparklinesResponse } from "../types/sparklines";

import { getJson } from "./apiClient";

export async function fetchSparklines(
  symbols: string[],
  resolution = "60",
  signal?: AbortSignal,
): Promise<SparklinesResponse> {
  const params = new URLSearchParams({
    symbols: symbols.join(","),
    resolution,
  });

  const data = await getJson<SparklinesResponse>(
    `/api/markets/sparklines?${params.toString()}`,
    signal,
  );

  if (!data.success) {
    throw new Error("داده نمودارک دریافتی معتبر نیست.");
  }

  return data;
}

import type { SparklinesResponse, SparklineSeries } from "../types/sparklines";
import { getWallexCandles } from "./wallexClient";

const RESOLUTION_RANGES: Record<string, number> = {
  "1": 12 * 3600,
  "60": 3 * 86400,
  "180": 7 * 86400,
  "360": 14 * 86400,
  "720": 30 * 86400,
  "1D": 180 * 86400,
};

const SPARKLINE_POINTS = 48;

function downsample(points: number[], target: number): number[] {
  if (points.length <= target) return points;
  const step = points.length / target;
  return Array.from({ length: target }, (_, i) => points[Math.floor(i * step)]);
}

export async function fetchSparklines(
  symbols: string[],
  resolution = "60",
  signal?: AbortSignal,
): Promise<SparklinesResponse> {
  const now = Math.floor(Date.now() / 1000);
  const range = RESOLUTION_RANGES[resolution] ?? RESOLUTION_RANGES["60"];
  const from = now - range;

  const results = await Promise.allSettled(
    symbols.map((symbol) => getWallexCandles(symbol, resolution, from, now, signal)),
  );

  const sparklines: Record<string, SparklineSeries> = {};

  symbols.forEach((symbol, i) => {
    const result = results[i];
    if (result.status === "rejected" || result.value.s !== "ok") {
      sparklines[symbol] = { points: [], first: 0, last: 0, changePercent: 0, count: 0 };
      return;
    }

    const closes = result.value.c ?? [];
    const points = downsample(closes.map(Number), SPARKLINE_POINTS);
    const first = points[0] ?? 0;
    const last = points[points.length - 1] ?? 0;
    const changePercent = first > 0 ? ((last - first) / first) * 100 : 0;

    sparklines[symbol] = { points, first, last, changePercent, count: points.length };
  });

  return {
    success: true,
    resolution,
    fetchedAt: new Date().toISOString(),
    sparklines,
  };
}

import { Hono } from "hono";

import {
  MAX_SPARKLINE_SYMBOLS,
  SPARKLINE_POINTS,
  SPARKLINE_RANGES,
} from "../constants";

import {
  fetchCandles,
  isAllowedResolution,
  validateSymbol,
  withCache,
} from "../lib/wallex";

type Bindings = {
  ENVIRONMENT: string;
  FRONTEND_ORIGINS: string;
};

export interface SparklineSeries {
  points: number[];
  first: number;
  last: number;
  changePercent: number;
  count: number;
}

const sparklines = new Hono<{ Bindings: Bindings }>();

function downsample(
  values: number[],
  target: number,
): number[] {
  if (values.length <= target) return values;

  const step = (values.length - 1) / (target - 1);
  const result: number[] = [];

  for (let index = 0; index < target; index += 1) {
    result.push(values[Math.round(index * step)]);
  }

  return result;
}

async function buildSparklines(
  symbols: string[],
  resolution: "1" | "60" | "180" | "360" | "720" | "1D",
): Promise<Record<string, SparklineSeries>> {
  const now = Math.floor(Date.now() / 1000);

  const from =
    now - (SPARKLINE_RANGES[resolution] ?? 3 * 86400);

  const settled = await Promise.allSettled(
    symbols.map((symbol) =>
      fetchCandles(symbol, resolution, {
        from,
        to: now,
      }),
    ),
  );

  const output: Record<string, SparklineSeries> = {};

  settled.forEach((result, index) => {
    if (result.status !== "fulfilled") return;

    const closes = result.value
      .map((candle) => candle.close)
      .filter((value) => Number.isFinite(value) && value > 0);

    if (closes.length === 0) return;

    const points = downsample(closes, SPARKLINE_POINTS);
    const first = points[0];
    const last = points[points.length - 1];

    output[symbols[index]] = {
      points,
      first,
      last,
      changePercent:
        first > 0 ? ((last - first) / first) * 100 : 0,
      count: result.value.length,
    };
  });

  return output;
}

/**
 * GET /api/markets/sparklines?symbols=BTCTMN,ETHTMN&resolution=60
 * Compact close-price series used for mini charts on dashboard & markets.
 */
sparklines.get("/markets/sparklines", async (context) => {
  const rawSymbols = (context.req.query("symbols") || "")
    .split(",")
    .map((item) => item.trim().toUpperCase())
    .filter(Boolean);

  const symbols = [...new Set(rawSymbols)];

  if (symbols.length === 0) {
    return context.json(
      {
        success: false,
        message: "symbols query parameter is required",
      },
      400,
    );
  }

  if (symbols.length > MAX_SPARKLINE_SYMBOLS) {
    return context.json(
      {
        success: false,
        message: `At most ${MAX_SPARKLINE_SYMBOLS} symbols are allowed`,
      },
      400,
    );
  }

  const invalid = symbols.find(
    (symbol) => !validateSymbol(symbol),
  );

  if (invalid) {
    return context.json(
      {
        success: false,
        message: `Invalid market symbol: ${invalid}`,
      },
      400,
    );
  }

  const resolution =
    context.req.query("resolution") || "60";

  if (!isAllowedResolution(resolution)) {
    return context.json(
      {
        success: false,
        message: "Unsupported sparkline resolution",
      },
      400,
    );
  }

  const cacheKey = `wallex:sparklines:${resolution}:${[...symbols]
    .sort()
    .join(",")}`;

  const data = await withCache(
    cacheKey,
    30_000,
    () => buildSparklines(symbols, resolution),
  );

  context.header(
    "Cache-Control",
    "public, max-age=20, s-maxage=30",
  );

  return context.json({
    success: true,
    resolution,
    fetchedAt: new Date().toISOString(),
    sparklines: data,
  });
});

export default sparklines;

export const WALLEX_API = "https://api.wallex.ir";

/**
 * Wallex "udf/history" resolsutions (minutes for intraday, 1D for daily).
 */
export const ALLOWED_RESOLUTIONS = [
  "1",
  "60",
  "180",
  "360",
  "720",
  "1D",
] as const;

export type Resolution = (typeof ALLOWED_RESOLUTIONS)[number];

/** Default candle window (seconds) for every resolution. */
export const RESOLUTION_RANGES: Record<Resolution, number> = {
  "1": 12 * 3600,
  "60": 14 * 86400,
  "180": 30 * 86400,
  "360": 45 * 86400,
  "720": 60 * 86400,
  "1D": 120 * 86400,
};

export const MAX_CANDLE_RANGE_SECONDS = 366 * 86400;

/** Max symbols allowed in one sparkline request. */
export const MAX_SPARKLINE_SYMBOLS = 12;

/** Sparkline window per resolution (seconds). */
export const SPARKLINE_RANGES: Record<string, number> = {
  "1": 43200,
  "60": 3 * 86400,
  "180": 7 * 86400,
  "360": 14 * 86400,
  "720": 30 * 86400,
  "1D": 180 * 86400,
};

/** Number of points a sparkline should be downsampled to. */
export const SPARKLINE_POINTS = 48;

/** In-memory cache TTLs (ms). */
export const MARKET_CACHE_TTL_MS = 5_000;
export const CANDLE_CACHE_TTL_MS = 20_000;

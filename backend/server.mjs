import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";

// ---- inline env for Node runtime ----
const ENVIRONMENT = process.env.ENVIRONMENT || "production";
const FRONTEND_ORIGINS = process.env.FRONTEND_ORIGINS ||
  "http://localhost:5173,https://alibabaeeamin50-tech.github.io";
const PORT = Number(process.env.PORT) || 8787;

// ---- wallex fetch helper ----
const WALLEX_API = "https://api.wallex.ir";

async function wallexGet(path) {
  const res = await fetch(`${WALLEX_API}${path}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Wallex HTTP ${res.status}`);
  return res.json();
}

// ---- tiny cache ----
const cache = new Map();
async function withCache(key, ttlMs, loader) {
  const now = Date.now();
  const hit = cache.get(key);
  if (hit && hit.exp > now) return hit.val;
  const val = await loader();
  cache.set(key, { exp: now + ttlMs, val });
  return val;
}

// ---- market helpers ----
function toNum(v) { const n = Number(v); return isFinite(n) ? n : 0; }

function normalizeMarket(raw) {
  const s = raw.stats ?? {};
  return {
    symbol: raw.symbol ?? "",
    baseAsset: raw.baseAsset ?? "",
    quoteAsset: raw.quoteAsset ?? "",
    name: raw.faBaseAsset || raw.baseAsset || "",
    marketName: raw.faName || "",
    quoteName: raw.faQuoteAsset || raw.quoteAsset || "",
    lastPrice: String(s.lastPrice ?? ""),
    bidPrice: String(s.bidPrice ?? ""),
    askPrice: String(s.askPrice ?? ""),
    change24h: toNum(s["24h_ch"]),
    volume24h: String(s["24h_volume"] ?? ""),
    quoteVolume24h: String(s["24h_quoteVolume"] ?? ""),
    high24h: String(s["24h_highPrice"] ?? ""),
    low24h: String(s["24h_lowPrice"] ?? ""),
    lastTradeSide: String(s.lastTradeSide ?? ""),
    bidCount: toNum(s.bidCount),
    askCount: toNum(s.askCount),
  };
}

async function getMarkets() {
  return withCache("wallex:markets", 5000, async () => {
    const data = await wallexGet("/v1/markets");
    if (!data.success || !data.result?.symbols) throw new Error("Invalid Wallex response");
    return Object.values(data.result.symbols).map(normalizeMarket);
  });
}

// ---- sparkline helpers ----
const SPARKLINE_RANGES = { "1": 43200, "60": 259200, "180": 604800, "360": 1209600, "720": 2592000, "1D": 15552000 };

function downsample(arr, target) {
  if (arr.length <= target) return arr;
  const step = arr.length / target;
  return Array.from({ length: target }, (_, i) => arr[Math.floor(i * step)]);
}

// ---- overview builder ----
function buildOverview(markets) {
  const tmn = markets.filter(m => m.quoteAsset.toUpperCase() === "TMN");
  const active = tmn.filter(m => toNum(m.quoteVolume24h) > 0);
  const totalVol = active.reduce((s, m) => s + toNum(m.quoteVolume24h), 0);
  const gainers = tmn.filter(m => m.change24h > 0).length;
  const losers = tmn.filter(m => m.change24h < 0).length;
  const sorted = [...active].sort((a, b) => b.change24h - a.change24h);
  const byVol = [...active].sort((a, b) => toNum(b.quoteVolume24h) - toNum(a.quoteVolume24h)).slice(0, 8);
  const toMover = m => ({ symbol: m.symbol, name: m.name, baseAsset: m.baseAsset, lastPrice: m.lastPrice, change24h: m.change24h, quoteVolume24h: m.quoteVolume24h, high24h: m.high24h, low24h: m.low24h });
  const slices = byVol.map(m => ({ symbol: m.symbol, name: m.name, baseAsset: m.baseAsset, quoteVolume24h: toNum(m.quoteVolume24h), share: totalVol > 0 ? (toNum(m.quoteVolume24h) / totalVol) * 100 : 0 }));
  const coveredShare = slices.reduce((s, sl) => s + sl.share, 0);
  return {
    totals: { markets: tmn.length, activeMarkets: active.length, quoteVolume24h: Math.round(totalVol) },
    breadth: { gainers, losers, flat: tmn.length - gainers - losers, total: tmn.length },
    sentiment: tmn.length > 0 ? Math.round((gainers / tmn.length) * 100) : 50,
    best: sorted[0] ? toMover(sorted[0]) : null,
    worst: sorted.at(-1) ? toMover(sorted.at(-1)) : null,
    topGainers: sorted.slice(0, 6).map(toMover),
    topLosers: [...sorted].reverse().slice(0, 6).map(toMover),
    mostTraded: slices,
    dominance: { slices: slices.slice(0, 6), otherShare: Math.max(0, 100 - coveredShare) },
  };
}

// ---- Hono app ----
const app = new Hono();

app.use("/api/*", cors({
  origin: (origin) => {
    const allowed = FRONTEND_ORIGINS.split(",").map(s => s.trim());
    return allowed.includes(origin) ? origin : allowed[0];
  },
  allowMethods: ["GET", "OPTIONS"],
  allowHeaders: ["Content-Type"],
  maxAge: 86400,
}));

app.get("/", c => c.json({ service: "VEXORA MARKET API", status: "running", environment: ENVIRONMENT }));
app.get("/api/health", c => c.json({ success: true, service: "vexora-market-api", timestamp: new Date().toISOString() }));

// Markets
app.get("/api/markets", async c => {
  const quote = (c.req.query("quote") || "TMN").toUpperCase();
  const search = (c.req.query("search") || "").trim().toLowerCase();
  const all = await getMarkets();
  const result = all
    .filter(m => quote === "ALL" || m.quoteAsset.toUpperCase() === quote)
    .filter(m => !search || [m.symbol, m.baseAsset, m.name, m.marketName].join(" ").toLowerCase().includes(search))
    .sort((a, b) => toNum(b.quoteVolume24h) - toNum(a.quoteVolume24h));
  c.header("Cache-Control", "public, max-age=10");
  return c.json({ success: true, source: "Wallex", quote, count: result.length, fetchedAt: new Date().toISOString(), markets: result });
});

app.get("/api/markets/sparklines", async c => {
  const symbols = (c.req.query("symbols") || "").split(",").map(s => s.trim().toUpperCase()).filter(Boolean);
  const resolution = c.req.query("resolution") || "60";
  if (!symbols.length) return c.json({ success: false, message: "symbols required" }, 400);
  const now = Math.floor(Date.now() / 1000);
  const range = SPARKLINE_RANGES[resolution] ?? SPARKLINE_RANGES["60"];
  const results = await Promise.allSettled(
    symbols.map(sym => withCache(`wallex:spark:${sym}:${resolution}`, 30000, async () => {
      const data = await wallexGet(`/v1/udf/history?symbol=${sym}&resolution=${resolution}&from=${now - range}&to=${now}`);
      return data.s === "ok" ? (data.c ?? []).map(Number) : [];
    }))
  );
  const sparklines = {};
  symbols.forEach((sym, i) => {
    const closes = results[i].status === "fulfilled" ? results[i].value : [];
    const points = downsample(closes, 48);
    const first = points[0] ?? 0, last = points.at(-1) ?? 0;
    sparklines[sym] = { points, first, last, changePercent: first > 0 ? ((last - first) / first) * 100 : 0, count: points.length };
  });
  c.header("Cache-Control", "public, max-age=20");
  return c.json({ success: true, resolution, fetchedAt: new Date().toISOString(), sparklines });
});

app.get("/api/markets/:symbol", async c => {
  const symbol = c.req.param("symbol").toUpperCase();
  const all = await getMarkets();
  const market = all.find(m => m.symbol === symbol);
  if (!market) return c.json({ success: false, message: "Market not found" }, 404);
  return c.json({ success: true, source: "Wallex", fetchedAt: new Date().toISOString(), market });
});

app.get("/api/markets/:symbol/depth", async c => {
  const symbol = c.req.param("symbol").toUpperCase();
  const data = await wallexGet(`/v1/depth?symbol=${symbol}`);
  return c.json({ success: true, symbol, asks: data.result?.ask ?? [], bids: data.result?.bid ?? [], fetchedAt: new Date().toISOString() });
});

app.get("/api/markets/:symbol/trades", async c => {
  const symbol = c.req.param("symbol").toUpperCase();
  const data = await wallexGet(`/v1/trades?symbol=${symbol}`);
  return c.json({ success: true, symbol, trades: data.result?.latestTrades ?? [], fetchedAt: new Date().toISOString() });
});

app.get("/api/markets/:symbol/candles", async c => {
  const symbol = c.req.param("symbol").toUpperCase();
  const resolution = c.req.query("resolution") || "60";
  const now = Math.floor(Date.now() / 1000);
  const ranges = { "1": 43200, "60": 1209600, "180": 2592000, "360": 3888000, "720": 5184000, "1D": 10368000 };
  const range = ranges[resolution] ?? ranges["60"];
  const data = await wallexGet(`/v1/udf/history?symbol=${symbol}&resolution=${resolution}&from=${now - range}&to=${now}`);
  const candles = data.s === "ok" ? (data.t ?? []).map((t, i) => ({ time: t, open: +data.o[i], high: +data.h[i], low: +data.l[i], close: +data.c[i], volume: +data.v[i] })) : [];
  return c.json({ success: true, symbol, resolution, status: data.s ?? "no_data", count: candles.length, candles, fetchedAt: new Date().toISOString() });
});

app.get("/api/overview", async c => {
  const markets = await getMarkets();
  const payload = buildOverview(markets);
  c.header("Cache-Control", "public, max-age=10");
  return c.json({ success: true, source: "Wallex", fetchedAt: new Date().toISOString(), ...payload });
});

app.notFound(c => c.json({ success: false, message: "Not found", code: "NOT_FOUND" }, 404));
app.onError((err, c) => {
  console.error("VEXORA API error:", err.message);
  return c.json({ success: false, message: "خطای سرور", code: "SERVER_ERROR" }, 502);
});

serve({ fetch: app.fetch, port: PORT });
console.log(`✅ VEXORA API on port ${PORT}`);

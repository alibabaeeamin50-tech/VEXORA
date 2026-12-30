import { Hono } from "hono";
import { cors } from "hono/cors";

type Bindings = {
  ENVIRONMENT: string;
  FRONTEND_ORIGINS: string;
  MARKET_CACHE: KVNamespace;
};

const app = new Hono<{ Bindings: Bindings }>();

const DEFAULT_ORIGINS =
  "http://localhost:5173,http://127.0.0.1:5173,https://alibabaeeamin50-tech.github.io";

app.use("/api/*", cors({
  origin: (origin, c) => {
    const allowed = (c.env.FRONTEND_ORIGINS || DEFAULT_ORIGINS)
      .split(",").map((s: string) => s.trim());
    return allowed.includes(origin) ? origin : allowed[0];
  },
  allowMethods: ["GET", "OPTIONS"],
  allowHeaders: ["Content-Type"],
  maxAge: 86400,
}));

app.get("/", (c) =>
  c.json({ service: "VEXORA MARKET API", status: "running", environment: c.env.ENVIRONMENT })
);

app.get("/api/health", (c) =>
  c.json({ success: true, service: "vexora-market-api", timestamp: new Date().toISOString() })
);

/** خواندن از KV و برگرداندن JSON */
async function fromKV(kv: KVNamespace, key: string): Promise<unknown | null> {
  const raw = await kv.get(key);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

app.get("/api/markets", async (c) => {
  const data = await fromKV(c.env.MARKET_CACHE, "wallex:markets");
  if (!data) return c.json({ success: false, message: "داده موجود نیست، لطفاً چند دقیقه دیگر تلاش کنید.", code: "NO_DATA" }, 503);
  const markets = data as Array<Record<string, unknown>>;
  const quote = (c.req.query("quote") || "TMN").toUpperCase();
  const search = (c.req.query("search") || "").toLowerCase();
  const result = markets
    .filter((m) => quote === "ALL" || String(m.quoteAsset).toUpperCase() === quote)
    .filter((m) => !search || [m.symbol, m.baseAsset, m.name, m.marketName].join(" ").toLowerCase().includes(search))
    .sort((a, b) => Number(b.quoteVolume24h) - Number(a.quoteVolume24h));
  c.header("Cache-Control", "public, max-age=10");
  return c.json({ success: true, source: "Wallex", quote, count: result.length, fetchedAt: new Date().toISOString(), markets: result });
});

app.get("/api/markets/sparklines", async (c) => {
  const data = await fromKV(c.env.MARKET_CACHE, "wallex:sparklines");
  if (!data) return c.json({ success: false, message: "داده sparkline موجود نیست.", code: "NO_DATA" }, 503);
  c.header("Cache-Control", "public, max-age=20");
  return c.json(data);
});

app.get("/api/overview", async (c) => {
  const data = await fromKV(c.env.MARKET_CACHE, "wallex:overview");
  if (!data) return c.json({ success: false, message: "داده overview موجود نیست.", code: "NO_DATA" }, 503);
  c.header("Cache-Control", "public, max-age=10");
  return c.json(data);
});

app.get("/api/markets/:symbol", async (c) => {
  const symbol = c.req.param("symbol").toUpperCase();
  const data = await fromKV(c.env.MARKET_CACHE, "wallex:markets") as Array<Record<string, unknown>> | null;
  if (!data) return c.json({ success: false, message: "داده موجود نیست.", code: "NO_DATA" }, 503);
  const market = data.find((m) => String(m.symbol).toUpperCase() === symbol);
  if (!market) return c.json({ success: false, message: "Market not found" }, 404);
  return c.json({ success: true, source: "Wallex", fetchedAt: new Date().toISOString(), market });
});

app.get("/api/markets/:symbol/depth", async (c) => {
  const symbol = c.req.param("symbol").toUpperCase();
  const data = await fromKV(c.env.MARKET_CACHE, `wallex:depth:${symbol}`);
  if (!data) return c.json({ success: false, message: "داده depth موجود نیست.", code: "NO_DATA" }, 503);
  return c.json(data);
});

app.get("/api/markets/:symbol/trades", async (c) => {
  const symbol = c.req.param("symbol").toUpperCase();
  const data = await fromKV(c.env.MARKET_CACHE, `wallex:trades:${symbol}`);
  if (!data) return c.json({ success: false, message: "داده trades موجود نیست.", code: "NO_DATA" }, 503);
  return c.json(data);
});

app.get("/api/markets/:symbol/candles", async (c) => {
  const symbol = c.req.param("symbol").toUpperCase();
  const resolution = c.req.query("resolution") || "60";
  const data = await fromKV(c.env.MARKET_CACHE, `wallex:candles:${symbol}:${resolution}`);
  if (!data) return c.json({ success: false, message: "داده candle موجود نیست.", code: "NO_DATA" }, 503);
  return c.json(data);
});

app.notFound((c) => c.json({ success: false, message: "Not found", code: "NOT_FOUND" }, 404));
app.onError((err, c) => {
  console.error("VEXORA API error:", err.message);
  return c.json({ success: false, message: "خطای سرور", code: "SERVER_ERROR" }, 500);
});

export default app;

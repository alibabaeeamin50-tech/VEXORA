/**
 * این اسکریپت از GitHub Actions اجرا می‌شه.
 * داده‌های Wallex رو می‌گیره و توی Cloudflare KV می‌ریزه.
 */

const KV_ACCOUNT_ID = process.env.CF_ACCOUNT_ID;
const KV_NAMESPACE_ID = process.env.CF_KV_NAMESPACE_ID;
const CF_API_TOKEN = process.env.CF_API_TOKEN;
const WALLEX = "https://api.wallex.ir";

async function wallexGet(path) {
  const r = await fetch(`${WALLEX}${path}`, { headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error(`Wallex ${path} -> HTTP ${r.status}`);
  return r.json();
}

async function kvPut(key, value, ttl = 360) {
  const url = `https://api.cloudflare.com/client/v4/accounts/${KV_ACCOUNT_ID}/storage/kv/namespaces/${KV_NAMESPACE_ID}/values/${encodeURIComponent(key)}`;
  const r = await fetch(url, {
    method: "PUT",
    headers: { Authorization: `Bearer ${CF_API_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(value),
  });
  if (!r.ok) {
    const t = await r.text();
    throw new Error(`KV PUT ${key} failed: ${t}`);
  }
  console.log(`✅ KV updated: ${key}`);
}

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

function buildOverview(markets) {
  const tmn = markets.filter(m => m.quoteAsset === "TMN");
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
    success: true, source: "Wallex", fetchedAt: new Date().toISOString(),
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

function downsample(arr, target) {
  if (arr.length <= target) return arr;
  const step = arr.length / target;
  return Array.from({ length: target }, (_, i) => arr[Math.floor(i * step)]);
}

async function main() {
  console.log("🔄 Fetching market data from Wallex...");

  // 1. Markets
  const marketsData = await wallexGet("/v1/markets");
  const markets = Object.values(marketsData.result.symbols).map(normalizeMarket);
  await kvPut("wallex:markets", markets);

  // 2. Overview
  const overview = buildOverview(markets);
  await kvPut("wallex:overview", overview);

  // 3. Sparklines for top 12 TMN markets by volume
  const top12 = markets
    .filter(m => m.quoteAsset === "TMN")
    .sort((a, b) => toNum(b.quoteVolume24h) - toNum(a.quoteVolume24h))
    .slice(0, 12)
    .map(m => m.symbol);

  const now = Math.floor(Date.now() / 1000);
  const sparklines = {};

  await Promise.allSettled(top12.map(async (sym) => {
    try {
      const data = await wallexGet(`/v1/udf/history?symbol=${sym}&resolution=60&from=${now - 259200}&to=${now}`);
      if (data.s === "ok") {
        const closes = (data.c ?? []).map(Number);
        const points = downsample(closes, 48);
        const first = points[0] ?? 0, last = points.at(-1) ?? 0;
        sparklines[sym] = { points, first, last, changePercent: first > 0 ? ((last - first) / first) * 100 : 0, count: points.length };
      }
    } catch (e) {
      console.warn(`⚠️ Sparkline failed for ${sym}: ${e.message}`);
    }
  }));

  await kvPut("wallex:sparklines", { success: true, resolution: "60", fetchedAt: new Date().toISOString(), sparklines });

  console.log("✅ All data synced to KV successfully!");
}

main().catch(e => { console.error("❌ Sync failed:", e.message); process.exit(1); });

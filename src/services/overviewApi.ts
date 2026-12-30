import type { MarketOverview, MarketMover, VolumeSlice } from "../types/overview";
import { getWallexMarkets, type WallexMarket } from "./wallexClient";

function toNum(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function toMover(raw: WallexMarket): MarketMover {
  const s = raw.stats;
  return {
    symbol: raw.symbol,
    name: raw.faBaseAsset || raw.baseAsset,
    baseAsset: raw.baseAsset,
    lastPrice: String(s.lastPrice),
    change24h: toNum(s["24h_ch"]),
    quoteVolume24h: String(s["24h_quoteVolume"]),
    high24h: String(s["24h_highPrice"]),
    low24h: String(s["24h_lowPrice"]),
  };
}

export async function fetchMarketOverview(signal?: AbortSignal): Promise<MarketOverview> {
  const raw = await getWallexMarkets(signal);

  const tmnMarkets = raw.filter((m) => m.quoteAsset?.toUpperCase() === "TMN");

  const gainers = tmnMarkets.filter((m) => toNum(m.stats["24h_ch"]) > 0);
  const losers = tmnMarkets.filter((m) => toNum(m.stats["24h_ch"]) < 0);
  const flat = tmnMarkets.filter((m) => toNum(m.stats["24h_ch"]) === 0);

  const sorted = [...tmnMarkets].sort(
    (a, b) => toNum(b.stats["24h_ch"]) - toNum(a.stats["24h_ch"]),
  );

  const totalVolume = tmnMarkets.reduce(
    (acc, m) => acc + toNum(m.stats["24h_quoteVolume"]),
    0,
  );

  const topByVolume = [...tmnMarkets]
    .sort((a, b) => toNum(b.stats["24h_quoteVolume"]) - toNum(a.stats["24h_quoteVolume"]))
    .slice(0, 10);

  const slices: VolumeSlice[] = topByVolume.map((m) => ({
    symbol: m.symbol,
    name: m.faBaseAsset || m.baseAsset,
    baseAsset: m.baseAsset,
    quoteVolume24h: toNum(m.stats["24h_quoteVolume"]),
    share: totalVolume > 0 ? (toNum(m.stats["24h_quoteVolume"]) / totalVolume) * 100 : 0,
  }));

  const topShare = slices.reduce((acc, s) => acc + s.share, 0);

  return {
    success: true,
    source: "Wallex",
    fetchedAt: new Date().toISOString(),
    totals: {
      markets: tmnMarkets.length,
      activeMarkets: tmnMarkets.filter((m) => toNum(m.stats["24h_volume"]) > 0).length,
      quoteVolume24h: totalVolume,
    },
    breadth: {
      gainers: gainers.length,
      losers: losers.length,
      flat: flat.length,
      total: tmnMarkets.length,
    },
    sentiment:
      tmnMarkets.length > 0
        ? Math.round((gainers.length / tmnMarkets.length) * 100)
        : 50,
    best: sorted.length > 0 ? toMover(sorted[0]) : null,
    worst: sorted.length > 0 ? toMover(sorted[sorted.length - 1]) : null,
    topGainers: sorted.slice(0, 5).map(toMover),
    topLosers: [...sorted].reverse().slice(0, 5).map(toMover),
    mostTraded: slices,
    dominance: {
      slices,
      otherShare: Math.max(0, 100 - topShare),
    },
  };
}

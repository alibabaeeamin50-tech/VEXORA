import type { Market, MarketsResponse } from "../types/market";
import { getWallexMarkets, type WallexMarket } from "./wallexClient";

function normalizeMarket(raw: WallexMarket): Market {
  const stats = raw.stats ?? ({} as WallexMarket["stats"]);
  return {
    symbol: raw.symbol ?? "",
    baseAsset: raw.baseAsset ?? "",
    quoteAsset: raw.quoteAsset ?? "",
    name: raw.faBaseAsset || raw.baseAsset || "",
    marketName: raw.faName || "",
    quoteName: raw.faQuoteAsset || raw.quoteAsset || "",
    lastPrice: String(stats.lastPrice ?? ""),
    bidPrice: String(stats.bidPrice ?? ""),
    askPrice: String(stats.askPrice ?? ""),
    change24h: Number(stats["24h_ch"] ?? 0),
    volume24h: String(stats["24h_volume"] ?? ""),
    quoteVolume24h: String(stats["24h_quoteVolume"] ?? ""),
    high24h: String(stats["24h_highPrice"] ?? ""),
    low24h: String(stats["24h_lowPrice"] ?? ""),
    lastTradeSide: String(stats.lastTradeSide ?? ""),
    bidCount: Number(stats.bidCount ?? 0),
    askCount: Number(stats.askCount ?? 0),
  };
}

export async function fetchMarkets(
  quote = "TMN",
  signal?: AbortSignal,
): Promise<MarketsResponse> {
  const raw = await getWallexMarkets(signal);

  const markets = raw
    .map(normalizeMarket)
    .filter(
      (m) => quote === "ALL" || m.quoteAsset.toUpperCase() === quote.toUpperCase(),
    )
    .sort((a, b) => Number(b.quoteVolume24h) - Number(a.quoteVolume24h));

  return {
    success: true,
    source: "Wallex",
    quote,
    count: markets.length,
    fetchedAt: new Date().toISOString(),
    markets,
  };
}

export async function fetchMarket(
  symbol: string,
  signal?: AbortSignal,
): Promise<Market> {
  const raw = await getWallexMarkets(signal);
  const found = raw.find((m) => m.symbol.toUpperCase() === symbol.toUpperCase());

  if (!found) throw new Error("اطلاعات این بازار یافت نشد.");

  return normalizeMarket(found);
}

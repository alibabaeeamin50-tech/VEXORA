export interface Market {
  symbol: string;
  baseAsset: string;
  quoteAsset: string;

  name: string;
  marketName: string;
  quoteName: string;

  lastPrice: string;
  bidPrice: string;
  askPrice: string;

  change24h: number;

  volume24h: string;
  quoteVolume24h: string;

  high24h: string;
  low24h: string;

  lastTradeSide: string;
  bidCount: number;
  askCount: number;
}

export interface MarketsResponse {
  success: boolean;
  source: string;
  quote: string;
  count: number;
  fetchedAt: string;
  markets: Market[];
}

export interface MarketResponse {
  success: boolean;
  source: string;
  fetchedAt: string;
  market: Market;
}

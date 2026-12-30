export interface DepthLevel {
  price: string;
  quantity: number;
  sum: string;
}

export interface MarketDepthResponse {
  success: boolean;
  symbol: string;
  asks: DepthLevel[];
  bids: DepthLevel[];
  fetchedAt: string;
}

export interface RecentTrade {
  symbol: string;
  quantity: string;
  price: string;
  sum: string;
  isBuyOrder: boolean;
  timestamp: string;
}

export interface RecentTradesResponse {
  success: boolean;
  symbol: string;
  trades: RecentTrade[];
  fetchedAt: string;
}

export type CandleResolution =
  | "1"
  | "60"
  | "180"
  | "360"
  | "720"
  | "1D";

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface CandlesResponse {
  success: boolean;
  symbol: string;
  resolution: CandleResolution;
  status: string;
  count: number;
  candles: Candle[];
  fetchedAt: string;
}

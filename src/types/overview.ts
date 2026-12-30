export interface MarketMover {
  symbol: string;
  name: string;
  baseAsset: string;
  lastPrice: string;
  change24h: number;
  quoteVolume24h: string;
  high24h: string;
  low24h: string;
}

export interface VolumeSlice {
  symbol: string;
  name: string;
  baseAsset: string;
  quoteVolume24h: number;
  share: number;
}

export interface MarketOverview {
  success: boolean;
  source: string;
  fetchedAt: string;

  totals: {
    markets: number;
    activeMarkets: number;
    quoteVolume24h: number;
  };

  breadth: {
    gainers: number;
    losers: number;
    flat: number;
    total: number;
  };

  sentiment: number;

  best: MarketMover | null;
  worst: MarketMover | null;

  topGainers: MarketMover[];
  topLosers: MarketMover[];

  mostTraded: VolumeSlice[];

  dominance: {
    slices: VolumeSlice[];
    otherShare: number;
  };
}

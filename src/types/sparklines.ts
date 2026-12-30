export interface SparklineSeries {
  points: number[];
  first: number;
  last: number;
  changePercent: number;
  count: number;
}

export interface SparklinesResponse {
  success: boolean;
  resolution: string;
  fetchedAt: string;
  sparklines: Record<string, SparklineSeries>;
}

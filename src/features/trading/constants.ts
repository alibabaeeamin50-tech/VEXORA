import type { CandleResolution } from "../../types/marketDetails";

export interface ResolutionOption {
  value: CandleResolution;
  label: string;
}

export const RESOLUTION_OPTIONS: ResolutionOption[] = [
  { value: "1", label: "۱ دقیقه" },
  { value: "60", label: "۱ ساعت" },
  { value: "180", label: "۳ ساعت" },
  { value: "360", label: "۶ ساعت" },
  { value: "720", label: "۱۲ ساعت" },
  { value: "1D", label: "۱ روز" },
];

export const INDICATOR_META = {
  sma20: { label: "SMA ۲۰", color: "#5fa8ff" },
  sma50: { label: "SMA ۵۰", color: "#f0b35c" },
  rsi: { label: "RSI ۱۴", color: "#c184ff" },
  macd: { label: "MACD", color: "#5fa8ff" },
  macdSignal: { label: "سیگنال", color: "#f0b35c" },
} as const;

export const DEFAULT_SYMBOL = "BTCTMN";

export const MAIN_PANE_BASE_HEIGHT = 340;
export const RSI_PANE_HEIGHT = 112;
export const MACD_PANE_HEIGHT = 124;

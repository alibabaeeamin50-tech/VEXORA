import { useEffect, useMemo, useRef, useState } from "react";

import {
  CandlestickSeries,
  ColorType,
  HistogramSeries,
  LineSeries,
  LineStyle,
  createChart,
  type IChartApi,
  type ISeriesApi,
  type UTCTimestamp,
} from "lightweight-charts";

import type {
  Candle,
  CandleResolution,
} from "../../../types/marketDetails";

import { formatNumber } from "../../../utils/format";

import {
  INDICATOR_META,
  MACD_PANE_HEIGHT,
  MAIN_PANE_BASE_HEIGHT,
  RESOLUTION_OPTIONS,
  RSI_PANE_HEIGHT,
} from "../constants";

import {
  lastValue,
  macd,
  rsi,
  sma,
  toLineData,
} from "../utils/indicators";

type Props = {
  candles: Candle[];
  loading: boolean;
  error: boolean;
  resolution: CandleResolution;
  onResolutionChange: (value: CandleResolution) => void;
};

const UP_COLOR = "#28c693";
const DOWN_COLOR = "#e27c80";
const VOLUME_SCALE_ID = "volume";

type ChartPanes = ReturnType<IChartApi["panes"]>;

function mapLineData(
  data: Array<{ time: number; value: number }>,
) {
  return data.map((point) => ({
    time: point.time as UTCTimestamp,
    value: point.value,
  }));
}

export default function MarketChart({
  candles,
  loading,
  error,
  resolution,
  onResolutionChange,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef =
    useRef<ISeriesApi<"Candlestick"> | null>(null);
  const volumeSeriesRef =
    useRef<ISeriesApi<"Histogram"> | null>(null);
  const sma20SeriesRef =
    useRef<ISeriesApi<"Line"> | null>(null);
  const sma50SeriesRef =
    useRef<ISeriesApi<"Line"> | null>(null);
  const rsiSeriesRef =
    useRef<ISeriesApi<"Line"> | null>(null);
  const macdHistogramRef =
    useRef<ISeriesApi<"Histogram"> | null>(null);
  const macdLineRef =
    useRef<ISeriesApi<"Line"> | null>(null);
  const macdSignalRef =
    useRef<ISeriesApi<"Line"> | null>(null);
  const panesRef = useRef<ChartPanes | null>(null);

  const [showVolume, setShowVolume] = useState(true);
  const [showMa, setShowMa] = useState(true);
  const [showRsi, setShowRsi] = useState(true);
  const [showMacd, setShowMacd] = useState(true);

  const indicators = useMemo(() => {
    const closes = candles.map((candle) => candle.close);
    const times = candles.map((candle) => candle.time);

    const sma20 = sma(closes, 20);
    const sma50 = sma(closes, 50);
    const rsi14 = rsi(closes, 14);
    const macdResult = macd(closes);

    return {
      times,
      sma20,
      sma50,
      rsi14,
      macdResult,
      latest: {
        sma20: lastValue(sma20),
        sma50: lastValue(sma50),
        rsi: lastValue(rsi14),
        macd: lastValue(macdResult.macd),
        macdSignal: lastValue(macdResult.signal),
      },
    };
  }, [candles]);

  const chartHeight =
    MAIN_PANE_BASE_HEIGHT +
    (showRsi ? RSI_PANE_HEIGHT : 0) +
    (showMacd ? MACD_PANE_HEIGHT : 0);

  // ساخت نمودار و سری‌ها (یک بار در طول عمر کامپوننت)
  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const chart = createChart(container, {
      autoSize: true,
      layout: {
        background: {
          type: ColorType.Solid,
          color: "#131c16",
        },
        textColor: "#93a297",
        fontFamily: "Vazirmatn Variable",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: "rgba(32, 45, 37, 0.55)" },
        horzLines: { color: "rgba(32, 45, 37, 0.55)" },
      },
      rightPriceScale: {
        borderColor: "#29382f",
        scaleMargins: { top: 0.08, bottom: 0.24 },
      },
      timeScale: {
        borderColor: "#29382f",
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 4,
        barSpacing: 7,
      },
      crosshair: {
        vertLine: {
          color: "rgba(82, 118, 93, 0.6)",
          labelBackgroundColor: "#1c2b21",
        },
        horzLine: {
          color: "rgba(82, 118, 93, 0.6)",
          labelBackgroundColor: "#1c2b21",
        },
      },
      localization: {
        priceFormatter: (price: number) =>
          new Intl.NumberFormat("fa-IR", {
            maximumFractionDigits: 0,
          }).format(price),
      },
    });

    const candleSeries = chart.addSeries(
      CandlestickSeries,
      {
        upColor: UP_COLOR,
        downColor: DOWN_COLOR,
        borderUpColor: UP_COLOR,
        borderDownColor: DOWN_COLOR,
        wickUpColor: UP_COLOR,
        wickDownColor: DOWN_COLOR,
        priceLineVisible: true,
        priceLineColor: "#4d6b57",
      },
      0,
    );

    const volumeSeries = chart.addSeries(
      HistogramSeries,
      {
        priceScaleId: VOLUME_SCALE_ID,
        priceFormat: { type: "volume" },
        priceLineVisible: false,
        lastValueVisible: false,
      },
      0,
    );

    chart
      .priceScale(VOLUME_SCALE_ID, 0)
      .applyOptions({
        scaleMargins: { top: 0.82, bottom: 0 },
      });

    const sma20Series = chart.addSeries(
      LineSeries,
      {
        color: INDICATOR_META.sma20.color,
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: false,
        crosshairMarkerVisible: false,
      },
      0,
    );

    const sma50Series = chart.addSeries(
      LineSeries,
      {
        color: INDICATOR_META.sma50.color,
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: false,
        crosshairMarkerVisible: false,
      },
      0,
    );

    // پنل‌های مستقل برای RSI و MACD
    chart.addPane(true);
    chart.addPane(true);

    const rsiSeries = chart.addSeries(
      LineSeries,
      {
        color: INDICATOR_META.rsi.color,
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: true,
        crosshairMarkerVisible: false,
      },
      1,
    );

    rsiSeries.createPriceLine({
      price: 70,
      color: "rgba(255, 255, 255, 0.16)",
      lineWidth: 1,
      lineStyle: LineStyle.Dashed,
      axisLabelVisible: false,
      title: "",
    });

    rsiSeries.createPriceLine({
      price: 30,
      color: "rgba(255, 255, 255, 0.16)",
      lineWidth: 1,
      lineStyle: LineStyle.Dashed,
      axisLabelVisible: false,
      title: "",
    });

    chart
      .priceScale("right", 1)
      .applyOptions({
        scaleMargins: { top: 0.16, bottom: 0.16 },
      });

    const macdHistogram = chart.addSeries(
      HistogramSeries,
      {
        priceLineVisible: false,
        lastValueVisible: false,
      },
      2,
    );

    const macdLine = chart.addSeries(
      LineSeries,
      {
        color: INDICATOR_META.macd.color,
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: false,
        crosshairMarkerVisible: false,
      },
      2,
    );

    const macdSignal = chart.addSeries(
      LineSeries,
      {
        color: INDICATOR_META.macdSignal.color,
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: false,
        crosshairMarkerVisible: false,
      },
      2,
    );

    const panes = chart.panes();
    panes[0]?.setStretchFactor(3.4);
    panes[1]?.setStretchFactor(1);
    panes[2]?.setStretchFactor(1.15);

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;
    volumeSeriesRef.current = volumeSeries;
    sma20SeriesRef.current = sma20Series;
    sma50SeriesRef.current = sma50Series;
    rsiSeriesRef.current = rsiSeries;
    macdHistogramRef.current = macdHistogram;
    macdLineRef.current = macdLine;
    macdSignalRef.current = macdSignal;
    panesRef.current = panes;

    return () => {
      chart.remove();

      chartRef.current = null;
      candleSeriesRef.current = null;
      volumeSeriesRef.current = null;
      sma20SeriesRef.current = null;
      sma50SeriesRef.current = null;
      rsiSeriesRef.current = null;
      macdHistogramRef.current = null;
      macdLineRef.current = null;
      macdSignalRef.current = null;
      panesRef.current = null;
    };
  }, []);
// تغذیه داده‌ها به سری‌ها
  useEffect(() => {
    const chart = chartRef.current;
    const candleSeries = candleSeriesRef.current;

    if (!chart || !candleSeries) return;

    const times = indicators.times;

    candleSeries.setData(
      candles.map((candle) => ({
        time: candle.time as UTCTimestamp,
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
      })),
    );

    volumeSeriesRef.current?.setData(
      candles.map((candle) => ({
        time: candle.time as UTCTimestamp,
        value: candle.volume,
        color:
          candle.close >= candle.open
            ? "rgba(40, 198, 147, 0.42)"
            : "rgba(226, 124, 128, 0.42)",
      })),
    );

    sma20SeriesRef.current?.setData(
      mapLineData(toLineData(times, indicators.sma20)),
    );

    sma50SeriesRef.current?.setData(
      mapLineData(toLineData(times, indicators.sma50)),
    );

    rsiSeriesRef.current?.setData(
      mapLineData(toLineData(times, indicators.rsi14)),
    );

    macdHistogramRef.current?.setData(
      toLineData(
        times,
        indicators.macdResult.histogram,
      ).map((point) => ({
        time: point.time as UTCTimestamp,
        value: point.value,
        color:
          point.value >= 0
            ? "rgba(40, 198, 147, 0.55)"
            : "rgba(226, 124, 128, 0.55)",
      })),
    );

    macdLineRef.current?.setData(
      mapLineData(
        toLineData(times, indicators.macdResult.macd),
      ),
    );

    macdSignalRef.current?.setData(
      mapLineData(
        toLineData(
          times,
          indicators.macdResult.signal,
        ),
      ),
    );

    if (candles.length > 0) {
      chart.timeScale().fitContent();
    }
  }, [candles, indicators]);

  // نمایش/مخفی‌سازی نشانگرها و پنل‌ها
  useEffect(() => {
    sma20SeriesRef.current?.applyOptions({
      visible: showMa,
    });

    sma50SeriesRef.current?.applyOptions({
      visible: showMa,
    });

    volumeSeriesRef.current?.applyOptions({
      visible: showVolume,
    });

    const panes = panesRef.current;

    panes?.[1]?.setVisible(showRsi);
    panes?.[2]?.setVisible(showMacd);
  }, [showMa, showVolume, showRsi, showMacd]);

  const { latest } = indicators;

  return (
    <section className="terminal-chart-card">
      <div className="terminal-chart-header">
        <div>
          <strong>نمودار قیمت</strong>
          <span>
            شکل شمعی · {formatNumber(candles.length)} کندل ·
            منبع والکس
          </span>
        </div>

        <div className="chart-periods">
          {RESOLUTION_OPTIONS.map((period) => (
            <button
              key={period.value}
              type="button"
              className={
                resolution === period.value
                  ? "period-active"
                  : ""
              }
              onClick={() =>
                onResolutionChange(period.value)
              }
            >
              {period.label}
            </button>
          ))}
        </div>
      </div>

      <div className="chart-toolbar">
        <div
          className="chart-toggles"
          role="group"
          aria-label="انتخاب نشانگرها"
        >
          <button
            type="button"
            aria-pressed={showMa}
            className={`chart-toggle ${showMa ? "is-on" : ""}`}
            onClick={() => setShowMa((value) => !value)}
          >
            میانگین متحرک
          </button>

          <button
            type="button"
            aria-pressed={showVolume}
            className={`chart-toggle ${showVolume ? "is-on" : ""}`}
            onClick={() =>
              setShowVolume((value) => !value)
            }
          >
            حجم
          </button>

          <button
            type="button"
            aria-pressed={showRsi}
            className={`chart-toggle ${showRsi ? "is-on" : ""}`}
            onClick={() => setShowRsi((value) => !value)}
          >
            RSI
          </button>

          <button
            type="button"
            aria-pressed={showMacd}
            className={`chart-toggle ${showMacd ? "is-on" : ""}`}
            onClick={() =>
              setShowMacd((value) => !value)
            }
          >
            MACD
          </button>
        </div>

        <div className="chart-legend">
          {showMa && latest.sma20 !== null && (
            <span className="legend-chip legend-sma20">
              {INDICATOR_META.sma20.label}:{" "}
              {formatNumber(latest.sma20, 0)}
            </span>
          )}

          {showMa && latest.sma50 !== null && (
            <span className="legend-chip legend-sma50">
              {INDICATOR_META.sma50.label}:{" "}
              {formatNumber(latest.sma50, 0)}
            </span>
          )}

          {showRsi && latest.rsi !== null && (
            <span className="legend-chip legend-rsi">
              {INDICATOR_META.rsi.label}:{" "}
              {formatNumber(latest.rsi, 1)}
            </span>
          )}

          {showMacd && latest.macd !== null && (
            <span className="legend-chip legend-macd">
              {INDICATOR_META.macd.label}:{" "}
              {formatNumber(latest.macd, 0)}
            </span>
          )}
        </div>
      </div>

      <div className="terminal-chart-container">
        <div
          ref={containerRef}
          className="chart-canvas"
          style={{ height: chartHeight }}
        />

        {loading && (
          <div className="chart-overlay">
            در حال دریافت کندل‌ها...
          </div>
        )}

        {!loading && !error && candles.length === 0 && (
          <div className="chart-overlay">
            برای این بازه داده‌ای موجود نیست.
          </div>
        )}

        {!loading && error && (
          <div className="chart-overlay">
            دریافت نمودار ناموفق بود.
          </div>
        )}
      </div>
    </section>
  );
}

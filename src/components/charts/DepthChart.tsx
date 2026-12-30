import { useMemo } from "react";

import type { DepthLevel } from "../../types/marketDetails";
import { formatCompact } from "../../utils/format";

type Props = {
  bids: DepthLevel[];
  asks: DepthLevel[];
  maxLevels?: number;
};

const WIDTH = 520;
const HEIGHT = 180;
const TOP_PAD = 14;

interface CurvePoint {
  price: number;
  cumulative: number;
}

function quoteValue(level: DepthLevel): number {
  const price = Number(level.price);
  const quantity = Number(level.quantity);

  if (!Number.isFinite(price) || !Number.isFinite(quantity)) {
    return 0;
  }

  return Math.max(0, price * quantity);
}

function buildCurve(
  ordered: DepthLevel[],
  limit: number,
): CurvePoint[] {
  const curve: CurvePoint[] = [];
  let cumulative = 0;

  for (const level of ordered.slice(0, limit)) {
    const price = Number(level.price);

    if (!Number.isFinite(price) || price <= 0) continue;

    cumulative += quoteValue(level);
    curve.push({ price, cumulative });
  }

  return curve;
}

function round(value: number): string {
  return value.toFixed(2);
}

/**
 * نمودار عمق تجمعی دفتر سفارش (خرید سبز / فروش قرمز)
 */
export default function DepthChart({
  bids,
  asks,
  maxLevels = 28,
}: Props) {
  const { bidCurve, askCurve, minPrice, maxPrice, maxCumulative } =
    useMemo(() => {
      const orderedBids = [...bids].sort(
        (a, b) => Number(b.price) - Number(a.price),
      );

      const orderedAsks = [...asks].sort(
        (a, b) => Number(a.price) - Number(b.price),
      );

      const nextBidCurve = buildCurve(
        orderedBids,
        maxLevels,
      );

      const nextAskCurve = buildCurve(
        orderedAsks,
        maxLevels,
      );

      const prices = [
        ...nextBidCurve.map((point) => point.price),
        ...nextAskCurve.map((point) => point.price),
      ];

      return {
        bidCurve: nextBidCurve,
        askCurve: nextAskCurve,
        minPrice: prices.length ? Math.min(...prices) : 0,
        maxPrice: prices.length ? Math.max(...prices) : 1,
        maxCumulative: Math.max(
          nextBidCurve[nextBidCurve.length - 1]
            ?.cumulative ?? 0,
          nextAskCurve[nextAskCurve.length - 1]
            ?.cumulative ?? 0,
          1,
        ),
      };
    }, [bids, asks, maxLevels]);

  if (bidCurve.length === 0 && askCurve.length === 0) {
    return (
      <div className="depth-chart-empty">
        داده کافی برای رسم نمودار عمق موجود نیست.
      </div>
    );
  }

  const span = maxPrice - minPrice || 1;

  const x = (price: number) =>
    ((price - minPrice) / span) * WIDTH;

  const y = (cumulative: number) =>
    HEIGHT -
    (cumulative / maxCumulative) * (HEIGHT - TOP_PAD);

  const curveLine = (curve: CurvePoint[]) =>
    curve
      .map(
        (point, index) =>
          `${index === 0 ? "M" : "L"}${round(
            x(point.price),
          )} ${round(y(point.cumulative))}`,
      )
      .join(" ");

  const curveArea = (curve: CurvePoint[]) => {
    if (curve.length === 0) return "";

    const first = curve[0];
    const last = curve[curve.length - 1];

    const segments = [
      `M${round(x(first.price))} ${HEIGHT}`,
      `L${round(x(first.price))} ${round(
        y(first.cumulative),
      )}`,
      ...curve
        .slice(1)
        .map(
          (point) =>
            `L${round(x(point.price))} ${round(
              y(point.cumulative),
            )}`,
        ),
      `L${round(x(last.price))} ${HEIGHT}`,
      "Z",
    ];

    return segments.join(" ");
  };

  const bestBid = bidCurve[0];
  const bestAsk = askCurve[0];

  const midPrice =
    bestBid && bestAsk
      ? (bestBid.price + bestAsk.price) / 2
      : null;

  return (
    <svg
      className="depth-chart"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label="نمودار عمق دفتر سفارش"
    >
      <defs>
        <linearGradient
          id="depth-bid-fill"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop
            offset="0%"
            stopColor="#28c693"
            stopOpacity="0.34"
          />
          <stop
            offset="100%"
            stopColor="#28c693"
            stopOpacity="0.02"
          />
        </linearGradient>

        <linearGradient
          id="depth-ask-fill"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop
            offset="0%"
            stopColor="#e27c80"
            stopOpacity="0.32"
          />
          <stop
            offset="100%"
            stopColor="#e27c80"
            stopOpacity="0.02"
          />
        </linearGradient>
      </defs>

      {[0.33, 0.66].map((ratio) => (
        <line
          key={ratio}
          x1="0"
          x2={WIDTH}
          y1={HEIGHT * ratio}
          y2={HEIGHT * ratio}
          className="depth-grid-line"
        />
      ))}

      {bidCurve.length > 0 && (
        <>
          <path
            d={curveArea(bidCurve)}
            fill="url(#depth-bid-fill)"
          />
          <path
            d={curveLine(bidCurve)}
            className="depth-line depth-line-bid"
          />
        </>
      )}

      {askCurve.length > 0 && (
        <>
          <path
            d={curveArea(askCurve)}
            fill="url(#depth-ask-fill)"
          />
          <path
            d={curveLine(askCurve)}
            className="depth-line depth-line-ask"
          />
        </>
      )}

      {midPrice !== null && (
        <line
          x1={round(x(midPrice))}
          x2={round(x(midPrice))}
          y1="0"
          y2={HEIGHT}
          className="depth-mid-line"
        />
      )}

      {bidCurve.length > 0 && (
        <text
          x="8"
          y="16"
          className="depth-label depth-label-bid"
        >
          خرید: {formatCompact(maxCumulative)}
        </text>
      )}

      {askCurve.length > 0 && (
        <text
          x={WIDTH - 8}
          y="16"
          textAnchor="end"
          className="depth-label depth-label-ask"
        >
          فروش: {formatCompact(maxCumulative)}
        </text>
      )}
    </svg>
  );
}

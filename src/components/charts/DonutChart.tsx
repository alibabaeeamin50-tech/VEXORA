import { useMemo } from "react";

export interface DonutSlice {
  key: string;
  label: string;
  value: number;
  color: string;
}

type Props = {
  slices: DonutSlice[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
  className?: string;
};

const VIEW = 100;
const RADIUS = 38;
const GAP = 1.6;

/**
 * نمودار حلقه‌ای (دونات) برای سهم اجزا از کل
 */
export default function DonutChart({
  slices,
  size = 176,
  thickness = 12,
  centerLabel,
  centerValue,
  className = "",
}: Props) {
  const total = useMemo(
    () =>
      slices.reduce(
        (sum, slice) =>
          sum + Math.max(0, slice.value),
        0,
      ),
    [slices],
  );

  const circumference = 2 * Math.PI * RADIUS;

  let accumulated = 0;

  const segments = slices
    .filter((slice) => slice.value > 0)
    .map((slice) => {
      const share = total > 0 ? slice.value / total : 0;
      const length = Math.max(
        0,
        share * circumference - GAP,
      );
      const offset = -accumulated * circumference;
      accumulated += share;

      return {
        ...slice,
        dashArray: `${length} ${circumference - length}`,
        dashOffset: offset,
      };
    });

  return (
    <div
      className={`donut-chart ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox={`0 0 ${VIEW} ${VIEW}`}
        role="img"
        aria-label="نمودار سهم اجزا"
      >
        <circle
          cx={VIEW / 2}
          cy={VIEW / 2}
          r={RADIUS}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={thickness}
        />

        <g
          transform={`rotate(-90 ${VIEW / 2} ${VIEW / 2})`}
        >
          {segments.map((segment) => (
            <circle
              key={segment.key}
              cx={VIEW / 2}
              cy={VIEW / 2}
              r={RADIUS}
              fill="none"
              stroke={segment.color}
              strokeWidth={thickness}
              strokeDasharray={segment.dashArray}
              strokeDashoffset={segment.dashOffset}
              strokeLinecap="butt"
            />
          ))}
        </g>
      </svg>

      {(centerValue || centerLabel) && (
        <div className="donut-center">
          {centerValue && (
            <strong>{centerValue}</strong>
          )}
          {centerLabel && (
            <span>{centerLabel}</span>
          )}
        </div>
      )}
    </div>
  );
}

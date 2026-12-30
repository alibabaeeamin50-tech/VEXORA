import { useId } from "react";

type Props = {
  points: number[];
  width?: number;
  height?: number;
  /** جهت رنگ؛ اگر تعیین نشود از روند نقاط نتیجه می‌گیرد */
  positive?: boolean;
  strokeWidth?: number;
  className?: string;
};

/**
 * نمودارک خطی سبک (SVG خالص، بدون وابستگی خارجی)
 */
export default function Sparkline({
  points,
  width = 124,
  height = 40,
  positive,
  strokeWidth = 1.8,
  className = "",
}: Props) {
  const rawId = useId();
  const gradientId = `spark-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;

  if (points.length < 2) {
    return (
      <span
        className={`sparkline sparkline-empty ${className}`}
        aria-hidden="true"
      />
    );
  }

  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const pad = strokeWidth + 1.5;
  const usableWidth = width - pad * 2;
  const usableHeight = height - pad * 2;
  const stepX = usableWidth / (points.length - 1);

  const coords = points.map(
    (value, index) =>
      [
        pad + index * stepX,
        height - pad - ((value - min) / span) * usableHeight,
      ] as const,
  );

  const linePath = coords
    .map(
      ([x, y], index) =>
        `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`,
    )
    .join(" ");

  const first = coords[0];
  const last = coords[coords.length - 1];

  const areaPath = `${linePath} L${last[0].toFixed(
    2,
  )},${height} L${first[0].toFixed(2)},${height} Z`;

  const isUp =
    positive ??
    points[points.length - 1] >= points[0];

  const stateClass = isUp
    ? "sparkline-up"
    : "sparkline-down";

  return (
    <svg
      className={`sparkline ${stateClass} ${className}`}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      preserveAspectRatio="none"
      role="img"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop
            offset="0%"
            stopColor="currentColor"
            stopOpacity="0.3"
          />
          <stop
            offset="100%"
            stopColor="currentColor"
            stopOpacity="0"
          />
        </linearGradient>
      </defs>

      <path
        d={areaPath}
        fill={`url(#${gradientId})`}
      />

      <path
        d={linePath}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

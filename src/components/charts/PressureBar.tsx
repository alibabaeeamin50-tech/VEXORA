import { formatNumber } from "../../utils/format";

type Props = {
  buyValue: number;
  sellValue: number;
  buyLabel?: string;
  sellLabel?: string;
  compact?: boolean;
};

/**
 * نوار دو بخشی سهم خرید در مقابل فروش (فشار بازار)
 */
export default function PressureBar({
  buyValue,
  sellValue,
  buyLabel = "خرید",
  sellLabel = "فروش",
  compact = false,
}: Props) {
  const buy = Math.max(0, Number.isFinite(buyValue) ? buyValue : 0);
  const sell = Math.max(0, Number.isFinite(sellValue) ? sellValue : 0);
  const total = buy + sell;
  const buyShare = total > 0 ? (buy / total) * 100 : 50;
  const sellShare = 100 - buyShare;

  return (
    <div
      className={`pressure-bar${compact ? " pressure-bar-compact" : ""}`}
      role="img"
      aria-label={`فشار خرید ${formatNumber(buyShare, 0)} درصد در برابر فروش ${formatNumber(sellShare, 0)} درصد`}
    >
      <div className="pressure-bar-head">
        <span className="pressure-label pressure-label-buy">
          {buyLabel} {formatNumber(buyShare, 0)}٪
        </span>

        <span className="pressure-label pressure-label-sell">
          {formatNumber(sellShare, 0)}٪ {sellLabel}
        </span>
      </div>

      <div className="pressure-track">
        <span
          className="pressure-fill pressure-fill-buy"
          style={{ width: `${buyShare}%` }}
        />

        <span
          className="pressure-fill pressure-fill-sell"
          style={{ width: `${sellShare}%` }}
        />
      </div>
    </div>
  );
}

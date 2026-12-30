import {
  ArrowDownRight,
  ArrowUpRight,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";

import Sparkline from "../../../components/charts/Sparkline";

import type {
  MarketMover,
  MarketOverview,
} from "../../../types/overview";
import type { SparklineSeries } from "../../../types/sparklines";

import {
  formatChange,
  formatPrice,
} from "../../../utils/format";

type Props = {
  overview: MarketOverview | undefined;
  sparklines: Record<string, SparklineSeries>;
  loading: boolean;
};

type RowProps = {
  mover: MarketMover;
  points: number[];
};

function MoverRow({ mover, points }: RowProps) {
  const isUp = mover.change24h >= 0;

  return (
    <Link
      to={`/trade?symbol=${mover.symbol}`}
      className="mover-row"
    >
      <span className="mover-identity">
        <span className="market-asset-symbol">
          {mover.baseAsset.slice(0, 1)}
        </span>

        <span className="mover-name">
          <strong>{mover.name}</strong>
          <small>{mover.symbol}</small>
        </span>
      </span>

      <Sparkline
        points={points}
        width={92}
        height={34}
        positive={isUp}
      />

      <span className="mover-price">
        {formatPrice(mover.lastPrice)}
      </span>

      <span
        className={`change-pill ${
          isUp ? "is-up" : "is-down"
        }`}
      >
        {formatChange(mover.change24h)}
      </span>
    </Link>
  );
}

interface MoverColumn {
  id: string;
  title: string;
  icon: typeof TrendingUp;
  accentIcon: typeof TrendingUp;
  directionClass: string;
  movers: MarketMover[];
}

export default function MoversSection({
  overview,
  sparklines,
  loading,
}: Props) {
  const columns: MoverColumn[] = [
    {
      id: "gainers",
      title: "بیشترین رشد",
      icon: TrendingUp,
      accentIcon: ArrowUpRight,
      directionClass: "mover-card-up",
      movers: overview?.topGainers ?? [],
    },
    {
      id: "losers",
      title: "بیشترین افت",
      icon: TrendingDown,
      accentIcon: ArrowDownRight,
      directionClass: "mover-card-down",
      movers: overview?.topLosers ?? [],
    },
  ];

  return (
    <section
      className="landing-section"
      id="movers"
    >
      <div className="landing-container">
        <div className="landing-section-head">
          <div>
            <span className="landing-eyebrow">
              MARKET MOVERS
            </span>
            <h2>
              پیشروهای بازار در ۲۴ ساعت گذشته
            </h2>
            <p>
              بیشترین رشد و افت قیمت میان
              بازارهای فعال تومانی؛ برای دیدن
              نمودار و عمق بازار روی هر دارایی
              بزنید.
            </p>
          </div>

          <Link
            to="/markets"
            className="landing-text-link"
          >
            جدول کامل بازار
          </Link>
        </div>

        {loading && !overview ? (
          <div className="landing-movers-grid">
            <div className="landing-panel landing-skeleton" />
            <div className="landing-panel landing-skeleton" />
          </div>
        ) : (
          <div className="landing-movers-grid">
            {columns.map((column) => {
              const Icon = column.icon;
              const AccentIcon = column.accentIcon;

              return (
                <article
                  className="landing-panel mover-card"
                  key={column.id}
                >
                  <header
                    className={`mover-card-head ${column.directionClass}`}
                  >
                    <Icon size={17} />
                    <strong>{column.title}</strong>
                    <AccentIcon size={16} />
                  </header>

                  <div className="mover-list">
                    {column.movers.map((mover) => (
                      <MoverRow
                        key={mover.symbol}
                        mover={mover}
                        points={
                          sparklines[mover.symbol]
                            ?.points ?? []
                        }
                      />
                    ))}

                    {column.movers.length === 0 && (
                      <p className="landing-empty">
                        داده کافی برای نمایش موجود
                        نیست.
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

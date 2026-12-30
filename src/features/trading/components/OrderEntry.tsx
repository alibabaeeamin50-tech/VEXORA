
import { useState } from "react";
import { ArrowDownLeft, ArrowUpLeft } from "lucide-react";

import type { Market } from "../../../types/market";

type Props = {
  market: Market;
};

type OrderSide = "BUY" | "SELL";
type OrderType = "MARKET" | "LIMIT";

function formatNumber(value: number, maximumFractionDigits = 2) {
  if (!Number.isFinite(value)) return "—";

  return new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits,
  }).format(value);
}

export default function OrderEntry({ market }: Props) {
  const [side, setSide] = useState<OrderSide>("BUY");
  const [orderType, setOrderType] =
    useState<OrderType>("MARKET");

  const [quantity, setQuantity] = useState("");
  const [limitPrice, setLimitPrice] = useState("");

  const [preview, setPreview] = useState<{
    side: OrderSide;
    type: OrderType;
    quantity: number;
    price: number;
    total: number;
  } | null>(null);

  const marketPrice = Number(market.lastPrice);

  const executionPrice =
    orderType === "MARKET"
      ? marketPrice
      : Number(limitPrice);

  const quantityValue = Number(quantity);

  const total =
    quantityValue * executionPrice;

  const canPreview =
    quantity.trim() !== "" &&
    Number.isFinite(quantityValue) &&
    quantityValue > 0 &&
    Number.isFinite(executionPrice) &&
    executionPrice > 0 &&
    marketPrice > 0;

  function handlePreview(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!canPreview) return;

    setPreview({
      side,
      type: orderType,
      quantity: quantityValue,
      price: executionPrice,
      total,
    });
  }

  return (
    <section className="terminal-panel order-entry-panel">
      <div className="terminal-panel-heading">
        <strong>ثبت سفارش آزمایشی</strong>
        <span className="order-demo-label">شبیه‌سازی</span>
      </div>

      <div className="order-side-tabs">
        <button
          type="button"
          className={side === "BUY" ? "side-buy-active" : ""}
          onClick={() => {
            setSide("BUY");
            setPreview(null);
          }}
        >
          <ArrowUpLeft size={16} />
          خرید
        </button>

        <button
          type="button"
          className={side === "SELL" ? "side-sell-active" : ""}
          onClick={() => {
            setSide("SELL");
            setPreview(null);
          }}
        >
          <ArrowDownLeft size={16} />
          فروش
        </button>
      </div>

      <form className="order-entry-form" onSubmit={handlePreview}>
        <label>
          نوع سفارش

          <select
            value={orderType}
            onChange={(event) => {
              setOrderType(event.target.value as OrderType);
              setPreview(null);
            }}
          >
            <option value="MARKET">سفارش بازار</option>
            <option value="LIMIT">سفارش محدود</option>
          </select>
        </label>

        {orderType === "LIMIT" && (
          <label>
            قیمت سفارش (تومان)

            <input
              type="number"
              min="0"
              step="any"
              value={limitPrice}
              onChange={(event) => {
                setLimitPrice(event.target.value);
                setPreview(null);
              }}
              placeholder="قیمت موردنظر"
            />
          </label>
        )}

        <label>
          مقدار {market.baseAsset}

          <div className="order-input-wrap">
            <input
              type="number"
              min="0"
              step="any"
              value={quantity}
              onChange={(event) => {
                setQuantity(event.target.value);
                setPreview(null);
              }}
              placeholder={`مقدار ${market.baseAsset}`}
            />

            <span>{market.baseAsset}</span>
          </div>
        </label>

        <div className="order-calculation">
          <div>
            <span>قیمت مرجع</span>
            <strong>
              {formatNumber(marketPrice, 0)} تومان
            </strong>
          </div>

          <div>
            <span>مبلغ تقریبی سفارش</span>
            <strong>
              {formatNumber(total, 0)} تومان
            </strong>
          </div>

          <div>
            <span>کارمزد</span>
            <strong>پس از تعیین تعرفه</strong>
          </div>
        </div>

        <button
          type="submit"
          disabled={!canPreview}
          className={
            side === "BUY"
              ? "order-submit order-submit-buy"
              : "order-submit order-submit-sell"
          }
        >
          محاسبه و پیش‌نمایش سفارش
        </button>
      </form>

      {preview && (
        <div className="order-preview">
          <strong>پیش‌نمایش سفارش شما</strong>

          <div>
            <span>عملیات</span>
            <b>
              {preview.side === "BUY" ? "خرید" : "فروش"}
            </b>
          </div>

          <div>
            <span>نوع</span>
            <b>
              {preview.type === "MARKET"
                ? "بازار"
                : "محدود"}
            </b>
          </div>

          <div>
            <span>مقدار</span>
            <b>{formatNumber(preview.quantity, 8)} {market.baseAsset}</b>
          </div>

          <div>
            <span>مبلغ تقریبی</span>
            <b>{formatNumber(preview.total, 0)} تومان</b>
          </div>

          <p>
            این فقط پیش‌نمایش محاسباتی است؛ هنوز سفارشی ثبت یا اجرا نشده است.
          </p>
        </div>
      )}

      <div className="order-safety-note">
        موجودی و معاملات واقعی در این نسخه فعال نیستند.
      </div>
    </section>
  );
}

/**
 * توابع خالص نشانگرهای تکنیکال روی آرایه قیمت‌های بسته.
 * خروجی هر تابع هم‌طول ورودی است و مقادیر نامعتبر «null» می‌شوند.
 */
export type NullableSeries = Array<number | null>;

/** میانگین متحرک ساده */
export function sma(
  values: number[],
  period: number,
): NullableSeries {
  const result: NullableSeries = new Array<number | null>(
    values.length,
  ).fill(null);

  if (period <= 0 || values.length < period) {
    return result;
  }

  let windowSum = 0;

  for (let index = 0; index < values.length; index += 1) {
    windowSum += values[index];

    if (index >= period) {
      windowSum -= values[index - period];
    }

    if (index >= period - 1) {
      result[index] = windowSum / period;
    }
  }

  return result;
}

/** میانگین متحرک نمایی (بذر: SMA اولیه) */
export function ema(
  values: number[],
  period: number,
): NullableSeries {
  const result: NullableSeries = new Array<number | null>(
    values.length,
  ).fill(null);

  if (period <= 0 || values.length < period) {
    return result;
  }

  const multiplier = 2 / (period + 1);
  let seedSum = 0;
  let previous = 0;
  let seeded = false;

  for (let index = 0; index < values.length; index += 1) {
    if (!seeded) {
      seedSum += values[index];

      if (index === period - 1) {
        previous = seedSum / period;
        result[index] = previous;
        seeded = true;
      }

      continue;
    }

    previous =
      (values[index] - previous) * multiplier + previous;

    result[index] = previous;
  }

  return result;
}

/** شاخص قدرت نسبی (Wilder) */
export function rsi(
  values: number[],
  period = 14,
): NullableSeries {
  const result: NullableSeries = new Array<number | null>(
    values.length,
  ).fill(null);

  if (values.length <= period || period <= 0) {
    return result;
  }

  let gains = 0;
  let losses = 0;

  for (let index = 1; index <= period; index += 1) {
    const diff = values[index] - values[index - 1];

    if (diff >= 0) gains += diff;
    else losses -= diff;
  }

  let averageGain = gains / period;
  let averageLoss = losses / period;

  result[period] = toRsiValue(averageGain, averageLoss);

  for (
    let index = period + 1;
    index < values.length;
    index += 1
  ) {
    const diff = values[index] - values[index - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;

    averageGain =
      (averageGain * (period - 1) + gain) / period;

    averageLoss =
      (averageLoss * (period - 1) + loss) / period;

    result[index] = toRsiValue(
      averageGain,
      averageLoss,
    );
  }

  return result;
}

function toRsiValue(
  averageGain: number,
  averageLoss: number,
): number {
  if (averageLoss === 0) return 100;

  const relativeStrength = averageGain / averageLoss;

  return 100 - 100 / (1 + relativeStrength);
}

/** EMA روی یک سری که ممکن است ابتدای آن null باشد */
function emaOfNullable(
  values: NullableSeries,
  period: number,
): NullableSeries {
  const compact = values.filter(
    (value): value is number => value !== null,
  );

  const emaValues = ema(compact, period);

  const result: NullableSeries = new Array<number | null>(
    values.length,
  ).fill(null);

  let compactIndex = 0;

  for (
    let index = 0;
    index < values.length;
    index += 1
  ) {
    if (values[index] === null) continue;

    result[index] = emaValues[compactIndex];
    compactIndex += 1;
  }

  return result;
}

export interface MacdResult {
  macd: NullableSeries;
  signal: NullableSeries;
  histogram: NullableSeries;
}

/** مکدی (۱۲، ۲۶، ۹) */
export function macd(
  values: number[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9,
): MacdResult {
  const fastEma = ema(values, fastPeriod);
  const slowEma = ema(values, slowPeriod);

  const macdLine: NullableSeries = values.map(
    (_, index) => {
      const fast = fastEma[index];
      const slow = slowEma[index];

      return fast !== null && slow !== null
        ? fast - slow
        : null;
    },
  );

  const signalLine = emaOfNullable(
    macdLine,
    signalPeriod,
  );

  const histogram: NullableSeries = macdLine.map(
    (value, index) => {
      const signalValue = signalLine[index];

      return value !== null && signalValue !== null
        ? value - signalValue
        : null;
    },
  );

  return {
    macd: macdLine,
    signal: signalLine,
    histogram,
  };
}

/** آخرین مقدار غیر null یک سری */
export function lastValue(
  values: NullableSeries,
): number | null {
  for (
    let index = values.length - 1;
    index >= 0;
    index -= 1
  ) {
    const value = values[index];

    if (value !== null) return value;
  }

  return null;
}

/** تبدیل سری nullable به داده LineData نمایش‌پذیر در lightweight-charts */
export function toLineData(
  times: number[],
  values: NullableSeries,
): Array<{ time: number; value: number }> {
  const output: Array<{ time: number; value: number }> = [];

  for (
    let index = 0;
    index < Math.min(times.length, values.length);
    index += 1
  ) {
    const value = values[index];

    if (value === null || !Number.isFinite(value)) continue;

    output.push({ time: times[index], value });
  }

  return output;
}

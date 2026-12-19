/**
 * A dated series of a price or a value (VND integer strings), oldest first,
 * with the change from the previous point. Money stays BigInt; the percent is
 * whole basis points (1/100 of a percent), rounded half away from zero.
 */
export type ValuePoint<Source extends string = string> = {
  id: string;
  date: string;
  value: string;
  sequence: number;
  source: Source;
  /** False when the value moved because money went in or out (buy/sell),
   * so a change from the previous point would not be a price movement. */
  comparable?: boolean;
};

export type ValueHistoryRow<Source extends string = string> =
  ValuePoint<Source> & {
    change: string | null;
    changeBasisPoints: string | null;
  };

function divideRounded(numerator: bigint, denominator: bigint) {
  const negative = numerator < 0n !== denominator < 0n;
  const n = numerator < 0n ? -numerator : numerator;
  const d = denominator < 0n ? -denominator : denominator;
  const q = (n * 2n + d) / (d * 2n);
  return negative ? -q : q;
}

export function valueHistory<Source extends string>(
  points: ValuePoint<Source>[],
): ValueHistoryRow<Source>[] {
  const ordered = [...points].sort(
    (a, b) => a.date.localeCompare(b.date) || a.sequence - b.sequence,
  );
  return ordered.map((point, index) => {
    const previous = ordered[index - 1];
    if (!previous || point.comparable === false)
      return { ...point, change: null, changeBasisPoints: null };
    const before = BigInt(previous.value);
    const diff = BigInt(point.value) - before;
    return {
      ...point,
      change: diff.toString(),
      changeBasisPoints:
        before === 0n ? null : divideRounded(diff * 10000n, before).toString(),
    };
  });
}

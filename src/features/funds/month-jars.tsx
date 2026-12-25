import { JarPicture } from "@/components/jar-vessel";

/** More jars than this would be too small to tell apart. */
const MOST = 12;
/** "4.5" → 450 hundredths of a month. */
const hundredths = (value: string) => {
  const [whole, part = ""] = value.split(".");
  return BigInt(whole + part.slice(0, 2).padEnd(2, "0"));
};

/**
 * One jar for each month the fund is meant to cover, filled as far as its
 * money reaches. The number of months always stands beside it in words, also
 * while amounts are hidden, so the jars stay filled then too.
 */
export function MonthJars({
  months,
  target,
}: {
  months: string;
  target: string;
}) {
  const have = hundredths(months),
    wanted = (hundredths(target) + 99n) / 100n;
  const count = wanted > BigInt(MOST) ? MOST : Math.max(1, Number(wanted));
  return (
    <div className="month-jars" data-many={count > 6 || undefined}>
      {Array.from({ length: count }, (_, i) => {
        const left = have - BigInt(i) * 100n;
        const level = left <= 0n ? 0 : left >= 100n ? 100 : Number(left);
        return <JarPicture key={i} level={level} hidden={false} />;
      })}
    </div>
  );
}

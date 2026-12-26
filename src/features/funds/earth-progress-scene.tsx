import {
  clay,
  Flag,
  Ghost,
  ink,
  Line,
  main,
  parts,
  Shape,
  soft,
} from "@/components/drawing";
import type { FundId } from "@/domain/funds/schema";
import { useId } from "react";

/** Two brick patterns in turn, laid from the ground up. */
const bricks = Array.from({ length: 4 }, (_, row) =>
  (row % 2
    ? [
        [48, 18],
        [66, 36],
        [102, 36],
        [138, 36],
        [174, 18],
      ]
    : [48, 84, 120, 156].map((x) => [x, 36])
  ).map(([x, width]) => ({ x, width, y: 144 - row * 21 })),
).flat();
const roof = "M32 80L120 22L208 80Z";
const dome = "M36 164V104Q36 24 120 24T204 104V164Z";
const stairs = "M20 164V142H56V120H92V98H128V76H164V54H214V164Z";

/** Half the width of the dome at a height. */
const domeWidth = (y: number) =>
  y > 104 ? 84 : 84 * Math.sqrt(Math.max(0, (y - 20) / 84));

/** A house rises brick by brick, a dome and stairs are built up. */
export function EarthProgressScene({
  fund,
  progress: p,
}: {
  fund: FundId;
  progress: number;
}) {
  const clip = useId();
  if (fund === "emergency")
    return (
      <>
        <Ghost d="M48 164V80H192V164Z" />
        <Ghost d={roof} />
        {/* The last share is the roof, so 100% is the first finished house. */}
        {bricks
          .slice(0, parts(p, bricks.length + 2))
          .map(({ x, y, width }, i) => (
            <rect
              key={i}
              data-brick=""
              x={x}
              y={y}
              width={width}
              height="21"
              rx="3"
              fill={i % 3 ? main : clay}
              stroke={ink}
              strokeWidth="3.5"
            />
          ))}
        {p === 1 && (
          <>
            <Shape d={roof} fill={clay} />
            <Shape
              d="M106 164V128Q106 116 120 116T134 128V164Z"
              fill={soft}
              width={4}
            />
          </>
        )}
      </>
    );
  if (fund === "rainy_day") {
    const y = 150 - 126 * p,
      half = domeWidth(y);
    return (
      <>
        <Line
          d="M18 34L10 50M222 34L230 50M40 14L36 24M200 14L204 24"
          color={soft}
        />
        <Ghost d={dome} />
        {p > 0 && (
          <>
            <clipPath id={clip}>
              <rect data-level={y} y={y} width="240" height={170 - y} />
            </clipPath>
            <g clipPath={`url(#${clip})`}>
              <Shape d={dome} fill={clay} />
              <Line
                d="M40 128H88M152 128H200M42 92H198M66 56H174M66 128V162M176 128V162M80 92V128M160 92V128M120 56V92"
                width={3.5}
              />
              <Shape d="M94 164V128Q94 104 120 104T146 128V164Z" fill={soft} />
            </g>
            {p < 1 && <Line d={`M${120 - half} ${y}H${120 + half}`} />}
          </>
        )}
      </>
    );
  }
  const width = 23 + Math.max(16, p * 194);
  return (
    <>
      <Ghost d={stairs} />
      {p > 0 && (
        <>
          <clipPath id={clip}>
            <rect data-built={width} width={width} height="180" />
          </clipPath>
          <g clipPath={`url(#${clip})`}>
            <Shape d={stairs} />
          </g>
        </>
      )}
      <Flag x={190} y={52} reached={p === 1} />
    </>
  );
}

import {
  Ghost,
  ghost,
  ink,
  Level,
  Line,
  main,
  parts,
  Shape,
  soft,
  StackedCoin,
  warm,
} from "@/components/drawing";
import type { FundId } from "@/domain/funds/schema";
import { useId } from "react";

const piles = [
  [60, 5],
  [120, 8],
  [180, 5],
];
/** Laid row by row, so the three piles grow together. */
const stacked = Array.from({ length: 8 }, (_, row) =>
  piles
    .filter(([, coins]) => row < coins)
    .map(([x]) => ({ x, y: 162 - row * 15 })),
).flat();
const pouch =
  "M96 62Q58 92 50 128Q46 164 84 164H156Q194 164 190 128Q182 92 144 62Z";
const pouchCoins = [
  [72, 148],
  [96, 150],
  [120, 148],
  [144, 150],
  [168, 148],
  [84, 128],
  [108, 130],
  [132, 128],
  [156, 130],
  [74, 110],
  [98, 108],
  [122, 110],
  [146, 108],
  [166, 112],
  [110, 88],
  [134, 88],
];
const chest =
  "M44 72Q44 36 80 36H160Q196 36 196 72V152Q196 164 184 164H56Q44 164 44 152Z";

/** Coins pile up, a pouch and a chest fill. The first money is one coin. */
export function GoldProgressScene({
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
        {piles.map(([x, coins]) => {
          const top = 163 - coins * 15;
          return (
            <Ghost
              key={x}
              d={`M${x - 25} 163V${top + 6}Q${x - 25} ${top} ${x - 18} ${top}H${x + 18}Q${x + 25} ${top} ${x + 25} ${top + 6}V163Z`}
            />
          );
        })}
        {stacked.slice(0, parts(p, stacked.length)).map(({ x, y }, i) => (
          <StackedCoin key={i} x={x} y={y} fill={i % 2 ? soft : main} />
        ))}
      </>
    );
  if (fund === "rainy_day")
    return (
      <>
        <Shape
          d="M94 62L80 32Q100 22 120 34Q140 22 160 32L146 62Z"
          fill={soft}
        />
        <path d={pouch} fill={ghost} />
        <clipPath id={clip}>
          <path d={pouch} />
        </clipPath>
        <g clipPath={`url(#${clip})`}>
          {pouchCoins.slice(0, parts(p, pouchCoins.length)).map(([x, y]) => (
            <g key={x} data-coin="">
              <circle
                cx={x}
                cy={y}
                r="14"
                fill={main}
                stroke={ink}
                strokeWidth="3"
              />
              <Line d={`M${x} ${y - 5}V${y + 5}`} width={3} />
            </g>
          ))}
        </g>
        <Line d={pouch} />
        <Line d="M90 64H150" width={9} />
      </>
    );
  return (
    <>
      <path d={chest} fill={ghost} />
      <Level d={chest} progress={p} top={36} bottom={164} />
      <Line d={chest} />
      <Line d="M44 84H196M76 38V162M164 38V162" />
      <rect
        x="106"
        y="74"
        width="28"
        height="30"
        rx="6"
        fill={warm}
        stroke={ink}
        strokeWidth="4.5"
      />
      <Line d="M120 85V93" />
    </>
  );
}

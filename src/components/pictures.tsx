import type { ReactNode } from "react";
import {
  clay,
  Done,
  Flag,
  Flame,
  GroundShadow,
  ink,
  Line,
  main,
  paper,
  rim,
  Shape,
  soft,
  Sprout,
  StackedCoin,
  warm,
} from "./drawing";

/** One drawing for every theme: only its colours change. */
function Picture({ scene, children }: { scene: string; children: ReactNode }) {
  return (
    <svg
      className="garden-art"
      data-scene={scene}
      data-every-theme=""
      viewBox="0 0 240 180"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <GroundShadow />
      {children}
    </svg>
  );
}

/** Reports: a notebook with a chart. */
export function ReportPicture() {
  return (
    <Picture scene="report">
      <rect
        x="50"
        y="18"
        width="146"
        height="140"
        rx="14"
        fill={paper}
        stroke={ink}
        strokeWidth="5"
      />
      <Shape d="M50 30Q50 18 64 18H78V158H64Q50 158 50 146Z" fill={soft} />
      <Line d="M42 48H60M42 88H60M42 128H60" width={6} color={rim} />
      <Line d="M96 42H146" width={7} color={soft} />
      {[
        [94, 32],
        [118, 50],
        [142, 42],
        [166, 72],
      ].map(([x, height]) => (
        <rect
          key={x}
          x={x}
          y={142 - height}
          width="17"
          height={height}
          rx="4"
          fill={x === 166 ? main : soft}
          stroke={ink}
          strokeWidth="3.5"
        />
      ))}
    </Picture>
  );
}

const trail = [
  [36, 158],
  [118, 142],
  [70, 116],
  [120, 92],
  [92, 70],
  [104, 44],
];
const steps = trail
  .slice(1)
  .map(([x, y], i) => Math.hypot(x - trail[i][0], y - trail[i][1]));
/** How far up the trail a share of the goal has come. */
function climbed(progress: number) {
  let left = progress * steps.reduce((sum, step) => sum + step, 0);
  let i = 0;
  while (i < steps.length - 1 && left > steps[i]) left -= steps[i++];
  const share = Math.min(1, left / steps[i]);
  const place = [0, 1].map(
    (k) => trail[i][k] + (trail[i + 1][k] - trail[i][k]) * share,
  );
  return { place, path: [...trail.slice(0, i + 1), place] };
}
const drawn = (points: number[][]) =>
  `M${points.map((point) => point.join(" ")).join("L")}`;

/** Goals: a trail up a mountain, as long as the share saved. */
export function GoalPicture({
  percent,
}: {
  /** 0–100; null draws the trail still to be walked. */
  percent: number | null;
}) {
  const progress = Math.min(1, Math.max(0, (percent ?? 0) / 100));
  const reached = progress === 1;
  const { place, path } = climbed(progress);
  return (
    <Picture scene="goal">
      <circle cx="196" cy="38" r="20" fill={warm} />
      <Shape d="M122 164L172 76L228 164Z" fill={paper} />
      <Shape d="M10 164L104 42L190 164Z" fill={soft} />
      <Line d={drawn(trail)} width={13} color={paper} />
      {percent === null ? (
        <path
          d={drawn(trail)}
          stroke={ink}
          strokeWidth="5"
          strokeDasharray="1 11"
        />
      ) : (
        progress > 0 && <Line d={drawn(path)} width={8} />
      )}
      <Flag x={104} y={52} reached={reached} />
      {percent !== null && !reached && (
        <circle
          data-climber=""
          cx={place[0]}
          cy={place[1]}
          r="11"
          fill={paper}
          stroke={ink}
          strokeWidth="6"
        />
      )}
      {reached && <Done />}
    </Picture>
  );
}

const jar =
  "M88 62Q88 72 76 78Q62 86 62 104V146Q62 162 80 162H160Q178 162 178 146V104Q178 86 164 78Q152 72 152 62Z";
/** Expenses before the first jar: a jar about to get its first coin. */
export function FirstCoinPicture() {
  return (
    <Picture scene="first-coin">
      <path d={jar} fill={paper} />
      <path
        d="M66 134q14-7 27 0t27 0 27 0 27 0V146Q174 160 160 160H80Q66 160 66 146Z"
        fill={soft}
      />
      <Line d={jar} />
      <Line d="M82 62H158" width={9} color={rim} />
      <Line d="M76 104V126" width={6} color={soft} />
      <circle
        cx="120"
        cy="28"
        r="17"
        fill={warm}
        stroke={ink}
        strokeWidth="4.5"
      />
      <Line d="M120 21V35" width={4.5} />
      <Line d="M92 18V30M148 18V30" width={4.5} color={rim} />
    </Picture>
  );
}

/** Places a drawing on the 360 × 240 sheet of the themed scenes. */
function Inset({ children }: { children: ReactNode }) {
  return (
    <g
      transform="translate(24 2) scale(1.3)"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </g>
  );
}

/** A candle just lit: a beginning, without a fire next to money. */
export function Candle() {
  return (
    <Inset>
      <circle cx="120" cy="58" r="46" fill={warm} opacity=".8" />
      <Shape d="M98 96H142V154H98Z" fill={paper} />
      <Line d="M98 108Q108 122 116 106" />
      <Line d="M120 96V84" width={4} />
      <Flame x={120} y={76} scale={0.62} />
      <Shape d="M74 152H166Q162 166 148 166H92Q78 166 74 152Z" fill={soft} />
      <Line d="M166 154Q186 146 178 134Q168 128 160 140" />
    </Inset>
  );
}

/** A seedling on a mound of soil. */
export function SoilSprout() {
  return (
    <Inset>
      <Shape d="M26 164Q70 118 120 118T214 164Z" fill={clay} />
      <Line d="M66 150L78 146M150 146L164 151M112 142L122 140" />
      <Sprout y={120} scale={1.35} />
    </Inset>
  );
}

/** Three lamps, each higher and brighter than the last. */
export function RisingLamps() {
  return (
    <Inset>
      {[
        [48, 132, 0.72],
        [120, 108, 0.95],
        [194, 78, 1.2],
      ].map(([x, y, scale]) => (
        <g key={x}>
          <Line d={`M${x} ${y + 12}V163`} width={7} />
          <Line d={`M${x - 18} ${y + 12}H${x + 18}`} width={8} />
          <Flame x={x} y={y - 4} scale={scale} />
        </g>
      ))}
    </Inset>
  );
}

/** Piles of coins growing from left to right. */
export function RisingCoins() {
  return (
    <Inset>
      {[
        [54, 2],
        [112, 4],
        [170, 7],
      ].map(([x, coins]) =>
        Array.from({ length: coins }, (_, row) => (
          <StackedCoin
            key={`${x}-${row}`}
            x={x}
            y={162 - row * 15}
            fill={row % 2 ? soft : main}
          />
        )),
      )}
      <Line d="M34 104L84 66L108 78L158 26" width={6} color={rim} />
      <Line d="M134 24H160V50" width={6} color={rim} />
    </Inset>
  );
}

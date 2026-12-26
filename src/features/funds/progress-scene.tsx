import { Done, GroundShadow } from "@/components/drawing";
import type { FundId } from "@/domain/funds/schema";
import { EarthProgressScene } from "./earth-progress-scene";
import { FireProgressScene } from "./fire-progress-scene";
import { ForestProgressScene } from "./forest-progress-scene";
import { GoldProgressScene } from "./gold-progress-scene";
import { WaterProgressScene } from "./water-progress-scene";

const scenes = {
  forest: ForestProgressScene,
  water: WaterProgressScene,
  gold: GoldProgressScene,
  fire: FireProgressScene,
  earth: EarthProgressScene,
};
/** Drawings that end at a flag on the right keep the mark away from it. */
const markLeft = (theme: string, fund: FundId) =>
  fund === "sinking" && theme !== "gold";

/**
 * A fund's drawing, from a dotted outline to the finished picture. Only the
 * dimensionless, clamped ratio crosses into SVG floating-point coordinates.
 */
export function ProgressScene({
  fund,
  percent,
  animate = false,
}: {
  fund: FundId;
  percent: string;
  animate?: boolean;
}) {
  const whole = percent.split(".")[0];
  const p =
    BigInt(whole) > 100n ? 1 : Math.min(1, Math.max(0, Number(percent) / 100));
  const stage =
    p === 0 ? 0 : p < 0.25 ? 1 : p < 0.5 ? 2 : p < 0.75 ? 3 : p < 1 ? 4 : 5;
  return (
    <svg
      className={`fund-scene ${animate ? "fund-scene-saved" : ""}`}
      data-scene={fund}
      data-stage={stage}
      data-progress={p}
      viewBox="0 0 240 180"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <GroundShadow />
      {Object.entries(scenes).map(([theme, Scene]) => (
        <g key={theme} data-visual-only={theme}>
          <Scene fund={fund} progress={p} />
          {p === 1 &&
            (markLeft(theme, fund) ? <Done x={34} y={34} /> : <Done />)}
        </g>
      ))}
    </svg>
  );
}

import {
  Flag,
  Ghost,
  ghost,
  ink,
  Level,
  Line,
  main,
  paper,
  rim,
  Shape,
  soft,
  warm,
} from "@/components/drawing";
import type { FundId } from "@/domain/funds/schema";

const drop =
  "M120 14C120 14 62 82 62 114A58 50 0 0 0 178 114C178 82 120 14 120 14Z";
const bucket = "M58 66H182L168 156Q167 164 158 164H82Q73 164 72 156Z";
const waves = "M12 158q14-8 28 0t28 0 28 0 28 0 28 0 28 0";

/** A drop and a bucket fill up; a boat reaches its pier. */
export function WaterProgressScene({
  fund,
  progress: p,
}: {
  fund: FundId;
  progress: number;
}) {
  if (fund === "emergency")
    return (
      <>
        <path d={drop} fill={ghost} />
        <Level d={drop} progress={p} top={14} bottom={164} />
        <Line d={drop} />
        <Line d="M84 118Q86 138 104 146" width={6} color={paper} />
      </>
    );
  if (fund === "rainy_day")
    return (
      <>
        <Line d="M58 66Q120 0 182 66" />
        {[
          [30, 40],
          [210, 36],
          [120, 46],
        ].map(([x, y]) => (
          <path
            key={x}
            d={drop}
            transform={`translate(${x} ${y}) scale(0.17) translate(-120 -100)`}
            fill={main}
            stroke={ink}
            strokeWidth="20"
          />
        ))}
        <path d={bucket} fill={ghost} />
        <Level d={bucket} progress={p} top={72} bottom={164} />
        <Line d={bucket} />
        <Line d="M50 66H190" width={8} />
      </>
    );
  const x = 46 + 112 * p;
  return (
    <>
      <Shape
        d="M190 164Q196 140 218 140Q238 142 238 164Z"
        fill={warm}
        width={4}
        color={rim}
      />
      <Flag x={208} y={142} reached={p === 1} />
      {p < 1 && (
        <g transform="translate(158 132)">
          <Ghost d="M-32 0H32L20 20H-20ZM2-66V-6H34Z" />
        </g>
      )}
      <g data-boat={x} transform={`translate(${x} 132)`}>
        <Shape d="M-32 0H32L20 20H-20Z" fill={ink} width={4} />
        <Shape d="M2-66V-6H34Z" width={4} />
        <Shape d="M-6-54L-30-8H-6Z" fill={soft} width={4} />
      </g>
      <Line d={waves} width={7} color={soft} />
      {p > 0 && (
        <path
          d={waves}
          stroke={ink}
          strokeWidth="7"
          pathLength="100"
          strokeDasharray={`${((x - 12) / 168) * 100} 200`}
        />
      )}
    </>
  );
}

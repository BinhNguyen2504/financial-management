import {
  Flame,
  GhostFlame,
  Line,
  main,
  paper,
  rim,
  Shape,
  soft,
  warm,
} from "@/components/drawing";
import type { FundId } from "@/domain/funds/schema";

/** A hearth and a lantern burn brighter; lamps light up along a way. */
export function FireProgressScene({
  fund,
  progress: p,
}: {
  fund: FundId;
  progress: number;
}) {
  if (fund === "emergency")
    return (
      <>
        <Shape d="M42 164V94Q42 20 120 20T198 94V164Z" fill={soft} />
        <Shape d="M68 164V100Q68 48 120 48T172 100V164Z" fill={paper} />
        <GhostFlame x={120} y={142} scale={1.3} />
        {p > 0 && <Flame x={120} y={142} scale={0.45 + 0.85 * p} />}
        <Line d="M88 158L152 150M88 150L152 158" width={9} color={rim} />
      </>
    );
  if (fund === "rainy_day")
    return (
      <>
        {p > 0 && (
          <circle
            cx="120"
            cy="104"
            r={46 + 38 * p}
            fill={warm}
            opacity={0.45 + 0.45 * p}
          />
        )}
        <Line d="M98 46V36Q120 8 142 36V46" />
        <Shape d="M74 52H166L158 154H82Z" fill={paper} />
        <GhostFlame x={120} y={136} scale={1.15} />
        {p > 0 && <Flame x={120} y={136} scale={0.42 + 0.73 * p} />}
        <Shape d="M66 52L80 40H160L174 52Z" fill={main} />
        <Line d="M74 160H166" width={9} />
      </>
    );
  return [0, 1, 2, 3, 4].map((i) => {
    const x = 30 + i * 45,
      y = 146 - i * 17,
      lit = Math.max(0, Math.min(1, p * 5 - i));
    return (
      <g key={i}>
        <Line d={`M${x} ${y + 8}V163`} width={6} />
        <Line d={`M${x - 13} ${y + 8}H${x + 13}`} width={7} />
        <GhostFlame x={x} y={y - 4} scale={0.66} />
        {lit > 0 && <Flame x={x} y={y - 4} scale={0.34 + 0.32 * lit} />}
      </g>
    );
  });
}

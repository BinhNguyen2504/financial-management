import {
  Flag,
  Ghost,
  ghost,
  ink,
  Line,
  main,
  paper,
  Shape,
  soft,
  Sprout,
  warm,
} from "@/components/drawing";
import type { FundId } from "@/domain/funds/schema";

const crown =
  "M120 20C150 20 168 40 164 62C186 72 186 106 160 114H80C54 106 54 72 76 62C72 40 90 20 120 20Z";
const umbrella =
  "M34 94Q40 22 120 20Q200 22 206 94Q184 78 163 94Q142 78 120 94Q98 78 77 94Q56 78 34 94Z";
const road = "M26 154C74 154 58 112 104 112C150 112 138 68 190 66";
const bends = [
  [
    [26, 154],
    [74, 154],
    [58, 112],
    [104, 112],
  ],
  [
    [104, 112],
    [150, 112],
    [138, 68],
    [190, 66],
  ],
];
/** A point on the road, from 0 to 1. */
function onRoad(share: number) {
  const bend = share < 0.5 ? 0 : 1;
  const u = share * 2 - bend,
    v = 1 - u,
    c = bends[bend];
  return [0, 1].map(
    (k) =>
      v * v * v * c[0][k] +
      3 * v * v * u * c[1][k] +
      3 * v * u * u * c[2][k] +
      u * u * u * c[3][k],
  );
}

/** A seedling grows into a tree, an umbrella opens, a road reaches its flag. */
export function ForestProgressScene({
  fund,
  progress: p,
}: {
  fund: FundId;
  progress: number;
}) {
  if (fund === "emergency") {
    const scale = 0.4 + 0.6 * p;
    return (
      <>
        <Ghost d={crown} />
        <Ghost d="M120 160V114" />
        {p > 0 && p <= 0.2 && <Sprout scale={0.7 + p * 2.4} />}
        {p > 0.2 && (
          <g
            data-tree={scale}
            transform={`translate(120 160) scale(${scale}) translate(-120 -160)`}
          >
            <Line
              d="M120 160V96M120 132L100 116M120 124L142 108"
              width={10 / scale}
            />
            <Shape d={crown} width={4.5 / scale} />
            <Line
              d="M88 84Q100 96 114 88M132 58Q146 66 152 54"
              width={4 / scale}
              color={soft}
            />
            {p === 1 &&
              [
                [92, 60],
                [142, 86],
                [122, 42],
              ].map(([x, y]) => (
                <circle
                  key={x}
                  cx={x}
                  cy={y}
                  r="7"
                  fill={warm}
                  stroke={ink}
                  strokeWidth="3"
                />
              ))}
          </g>
        )}
      </>
    );
  }
  if (fund === "rainy_day")
    return (
      <>
        <Line
          d="M22 20L14 38M218 20L226 38M44 6L40 16M196 6L200 16"
          color={soft}
        />
        <Ghost d={umbrella} />
        <Line d="M120 94V144Q120 162 140 156" width={7} />
        {p > 0 && (
          <g
            data-umbrella={0.2 + 0.8 * p}
            transform={`translate(120 0) scale(${0.2 + 0.8 * p} 1) translate(-120 0)`}
          >
            <path
              d={umbrella}
              fill={main}
              stroke={ink}
              strokeWidth="5"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M120 20Q84 48 77 94M120 20Q156 48 163 94"
              stroke={ink}
              strokeWidth="3.5"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        )}
      </>
    );
  const [x, y] = onRoad(Math.min(0.9, p));
  return (
    <>
      <Line d={road} width={22} color={ghost} />
      {p > 0 && (
        <path
          d={road}
          stroke={main}
          strokeWidth="22"
          pathLength="100"
          strokeDasharray={`${Math.max(3, p * 100)} 200`}
        />
      )}
      <Flag x={200} y={62} reached={p === 1} />
      {p < 1 && (
        <circle
          data-traveler={x}
          cx={x}
          cy={y}
          r="13"
          fill={paper}
          stroke={ink}
          strokeWidth="6"
        />
      )}
    </>
  );
}

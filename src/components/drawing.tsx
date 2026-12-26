import { useId, type ReactNode } from "react";
import "./drawing.css";

/*
 * Pieces shared by the drawings on a 240 × 180 sheet: few shapes and thick
 * lines, so that a picture still reads at the 76px it has on a phone.
 */
export const ink = "var(--garden-stem)";
export const main = "var(--garden-leaf)";
export const soft = "var(--garden-leaf-soft)";
export const warm = "var(--garden-sun)";
export const clay = "var(--garden-pot)";
export const rim = "var(--garden-pot-rim)";
export const paper = "var(--surface)";
export const ghost = "var(--drawing-ghost)";

export function Line({
  d,
  width = 5,
  color = ink,
}: {
  d: string;
  width?: number;
  color?: string;
}) {
  return <path d={d} stroke={color} strokeWidth={width} />;
}

export function Shape({
  d,
  fill = main,
  width = 5,
  color = ink,
}: {
  d: string;
  fill?: string;
  width?: number;
  color?: string;
}) {
  return <path d={d} fill={fill} stroke={color} strokeWidth={width} />;
}

/** The dotted outline of the finished picture. */
export function Ghost({ d }: { d: string }) {
  return (
    <path className="drawing-ghost" d={d} vectorEffect="non-scaling-stroke" />
  );
}

export function At({
  x,
  y,
  scale = 1,
  children,
}: {
  x: number;
  y: number;
  scale?: number;
  children: ReactNode;
}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>{children}</g>;
}

/** Parts of a whole already there: the first money always shows one. */
export const parts = (progress: number, total: number) =>
  progress > 0 ? Math.max(1, Math.floor(progress * total + 1e-9)) : 0;

/** Fills an outline from the bottom up; the first money already shows. */
export function Level({
  d,
  progress,
  top,
  bottom,
}: {
  d: string;
  progress: number;
  top: number;
  bottom: number;
}) {
  const clip = useId();
  if (progress <= 0) return null;
  const y = bottom - 14 - (bottom - top - 14) * progress;
  return (
    <>
      <clipPath id={clip}>
        <path d={d} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <path
          data-level={y}
          d={`M-10 ${y}q16-7 32 0t32 0 32 0 32 0 32 0 32 0 32 0 32 0V190H-10Z`}
          fill={main}
        />
      </g>
    </>
  );
}

const flame =
  "M0-61C9-38 30-36 30-13A30 30 0 0 1-30-13C-30-29-18-37-15-48Q-14-26-6-29Q5-36 0-61Z";
export function Flame({
  x,
  y,
  scale,
}: {
  x: number;
  y: number;
  scale: number;
}) {
  return (
    <g data-flame={scale} transform={`translate(${x} ${y}) scale(${scale})`}>
      <Shape d={flame} width={4 / scale} />
      <path d="M1-26Q18-9 11 4Q0 15-12 4Q-18-6-5-15Q-4-4 1-26Z" fill={warm} />
    </g>
  );
}
export function GhostFlame({
  x,
  y,
  scale,
}: {
  x: number;
  y: number;
  scale: number;
}) {
  return (
    <At x={x} y={y} scale={scale}>
      <Ghost d={flame} />
    </At>
  );
}

/** Blank until reached. */
export function Flag({
  x,
  y,
  reached,
}: {
  x: number;
  y: number;
  reached: boolean;
}) {
  return (
    <>
      <Line d={`M${x} ${y}V${y - 46}`} width={6} />
      <Shape
        d={`M${x} ${y - 46}L${x + 30} ${y - 34}L${x} ${y - 22}Z`}
        fill={reached ? main : paper}
        width={4}
      />
    </>
  );
}

/** A coin lying flat, seen from the side. */
export function StackedCoin({
  x,
  y,
  fill = main,
}: {
  x: number;
  y: number;
  fill?: string;
}) {
  return (
    <rect
      data-coin=""
      x={x - 25}
      y={y - 13}
      width="50"
      height="14"
      rx="7"
      fill={fill}
      stroke={ink}
      strokeWidth="3.5"
    />
  );
}

const leaf = "M0 0Q-46 2-40-34Q-4-36 0 0Z";
export function Sprout({ y = 160, scale }: { y?: number; scale: number }) {
  return (
    <At x={120} y={y} scale={scale}>
      <Line d="M0 0V-52" width={6 / scale} />
      <g transform="translate(0 -26)">
        <Shape d={leaf} width={3.5 / scale} />
      </g>
      <g transform="translate(0 -44) scale(-1 1)">
        <Shape d={leaf} fill={soft} width={3.5 / scale} />
      </g>
    </At>
  );
}

/** The mark of a finished picture. */
export function Done({ x = 208, y = 146 }: { x?: number; y?: number }) {
  return (
    <g data-done="" transform={`translate(${x} ${y})`}>
      <circle r="22" fill={ink} stroke={paper} strokeWidth="5" />
      <path d="M-10 1L-2 9L11-8" stroke={paper} strokeWidth="6" />
    </g>
  );
}

export function GroundShadow() {
  return (
    <ellipse cx="120" cy="166" rx="104" ry="9" fill="var(--garden-shadow)" />
  );
}

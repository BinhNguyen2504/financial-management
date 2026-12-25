"use client";
import { useId, type CSSProperties, type ReactNode } from "react";
import { useMoneyHidden } from "@/components/privacy";
import "./jar-vessel.css";

type Props = {
  /** 0–100, from `jarLevel`. */
  level: number;
  /** Over its limit or nearly empty. */
  low?: boolean;
  size?: "small" | "large";
  /** The emoji chosen for the jar. */
  children?: ReactNode;
};

/**
 * A jar whose fill drops as its money is spent. Decoration only: the amount
 * and state always stand next to it in words. With amounts hidden it shows no
 * fill, since the fill gives away how much is left.
 */
export function JarVessel(props: Props) {
  return <JarPicture {...props} hidden={useMoneyHidden()} />;
}

/** The same picture for sample figures, which have their own hide button. */
export function JarPicture({
  level,
  low = false,
  size = "small",
  hidden,
  children,
}: Props & { hidden: boolean }) {
  return (
    <span
      className="jar-vessel"
      data-size={size}
      data-low={(low && !hidden) || undefined}
      data-level={hidden ? undefined : level}
      aria-hidden="true"
      style={
        { "--jar-empty": `${100 - (hidden ? 0 : level)}%` } as CSSProperties
      }
    >
      {size === "large" ? (
        <GlassJar level={level} hidden={hidden} />
      ) : (
        <span className="jar-vessel-body">
          {!hidden && <span className="jar-vessel-fill" />}
        </span>
      )}
      {/* An empty-jar emoji would draw a jar inside the jar. */}
      {children && children !== "🫙" && (
        <span className="jar-vessel-emoji">{children}</span>
      )}
    </span>
  );
}

const glass =
  "M20 16h32c0 8 12 9 12 20v38c0 7-4 10-10 10H18c-6 0-10-3-10-10V36c0-11 12-12 12-20Z";
/** Drawn at a size where the neck, the lid and the water surface can be seen. */
function GlassJar({ level, hidden }: { level: number; hidden: boolean }) {
  const clip = useId();
  return (
    <svg className="jar-glass" viewBox="0 0 72 88" focusable="false">
      <clipPath id={clip}>
        <path d={glass} />
      </clipPath>
      <path className="jar-glass-back" d={glass} />
      {!hidden && (
        <g clipPath={`url(#${clip})`}>
          {/* 62 units separate the bottom of the jar from its neck. */}
          <g
            className="jar-vessel-fill"
            style={{ transform: `translateY(${(100 - level) * 0.62}px)` }}
          >
            {level > 0 && (
              <>
                <path
                  className="jar-water-back"
                  d="M0 21q9-5 18 0t18 0 18 0 18 0v70H0Z"
                />
                <path
                  className="jar-water"
                  d="M0 24q9 5 18 0t18 0 18 0 18 0v70H0Z"
                />
              </>
            )}
          </g>
        </g>
      )}
      <path className="jar-glass-line" d={glass} />
      <path className="jar-glass-shine" d="M16 42v20" />
      <rect className="jar-lid" x="17" y="5" width="38" height="11" rx="4" />
    </svg>
  );
}

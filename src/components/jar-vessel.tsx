"use client";
import type { CSSProperties, ReactNode } from "react";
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
      <span className="jar-vessel-body">
        {!hidden && <span className="jar-vessel-fill" />}
      </span>
      {/* An empty-jar emoji would draw a jar inside the jar. */}
      {children && children !== "🫙" && (
        <span className="jar-vessel-emoji">{children}</span>
      )}
    </span>
  );
}

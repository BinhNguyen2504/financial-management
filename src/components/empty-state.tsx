import type { ReactNode } from "react";

export function EmptyState({
  title,
  description,
  level = 3,
  children,
}: {
  title: string;
  /** 2 when nothing but the page title stands above it. */
  level?: 2 | 3;
  description: string;
  children?: ReactNode;
}) {
  const Heading = `h${level}` as const;
  return (
    <div className="friendly-empty">
      <Heading>{title}</Heading>
      <p>{description}</p>
      {children && <div className="expense-actions">{children}</div>}
    </div>
  );
}

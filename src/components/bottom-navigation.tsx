"use client";
import { Plus, Sprout } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { navigationModules } from "@/features/catalog";
import { useI18n } from "@/i18n/provider";
import { Modal } from "./modal";
import { ModuleIcon } from "./module-icon";
import "./bottom-navigation.css";

const savingPages = ["savings", "investments", "funds", "goals"] as const;

const records = [
  {
    href: "/budgets?add=spend",
    icon: "budgets",
    title: "Vừa chi",
    hint: "Trừ số tiền vừa chi khỏi một hũ.",
  },
  {
    href: "/income?add=income",
    icon: "income",
    title: "Vừa nhận tiền",
    hint: "Ghi lương hoặc một khoản thu khác.",
  },
  {
    href: "/savings?add=deposit",
    icon: "savings",
    title: "Để dành",
    hint: "Ghi tiền vừa cất vào khoản tiết kiệm.",
  },
] as const;

/**
 * Phone-only bar for the places and entries used every day. The fifth slot is
 * the shared Menu, which the stylesheet moves down here, so there is one menu.
 */
export function BottomNavigation() {
  const { t: tr, config: localize } = useI18n();
  const pathname = usePathname();
  const [sheet, setSheet] = useState<"record" | "saving" | null>(null);
  const items = localize(navigationModules);
  const title = (slug: string) =>
    items.find((item) => item.slug === slug)?.title ?? "";
  const tab = (slug: "overview" | "budgets") => (
    <Link
      href={`/${slug}`}
      aria-current={pathname === `/${slug}` ? "page" : undefined}
    >
      <ModuleIcon name={slug} size={22} />
      <span>{title(slug)}</span>
    </Link>
  );
  const choice = (
    href: string,
    icon: ReactNode,
    name: string,
    hint?: string,
  ) => (
    <li key={href}>
      <Link href={href} onClick={() => setSheet(null)}>
        <span className="sheet-icon">{icon}</span>
        <span>
          <strong>{name}</strong>
          {hint && <small>{hint}</small>}
        </span>
      </Link>
    </li>
  );
  return (
    <>
      <nav className="bottom-nav" aria-label={tr("Điều hướng nhanh")}>
        {tab("overview")}
        {tab("budgets")}
        <button
          type="button"
          className="bottom-nav-record"
          aria-haspopup="dialog"
          onClick={() => setSheet("record")}
        >
          <span>
            <Plus size={24} aria-hidden="true" />
          </span>
          <span>{tr("Ghi")}</span>
        </button>
        <button
          type="button"
          aria-haspopup="dialog"
          data-current={
            savingPages.some((slug) => pathname === `/${slug}`) || undefined
          }
          onClick={() => setSheet("saving")}
        >
          <Sprout size={22} strokeWidth={1.7} aria-hidden="true" />
          <span>{tr("Tích lũy")}</span>
        </button>
      </nav>
      {sheet && (
        <Modal
          title={sheet === "record" ? tr("Bạn muốn ghi gì?") : tr("Tích lũy")}
          size="confirm"
          onClose={() => setSheet(null)}
        >
          <ul className="sheet-choices">
            {sheet === "record"
              ? records.map((item) =>
                  choice(
                    item.href,
                    <ModuleIcon name={item.icon} size={22} />,
                    tr(item.title),
                    tr(item.hint),
                  ),
                )
              : savingPages.map((slug) =>
                  choice(
                    `/${slug}`,
                    <ModuleIcon name={slug} size={22} />,
                    title(slug),
                  ),
                )}
          </ul>
        </Modal>
      )}
    </>
  );
}

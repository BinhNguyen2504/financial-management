"use client";
import { Plus, Sprout } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { navigationModules } from "@/features/catalog";
import { useRecordForm } from "@/features/expenses/use-record-form";
import { useI18n } from "@/i18n/provider";
import { LoadingSpinner } from "./loading";
import { Modal } from "./modal";
import { ModuleIcon } from "./module-icon";
import "./bottom-navigation.css";

const savingPages = ["savings", "investments", "funds", "goals"] as const;

/**
 * Phone-only bar for the places and entries used every day. The fifth slot is
 * the shared Menu, which the stylesheet moves down here, so there is one menu.
 */
export function BottomNavigation() {
  const { t: tr, config: localize } = useI18n();
  const pathname = usePathname();
  const [saving, setSaving] = useState(false);
  const record = useRecordForm();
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
  return (
    <>
      <nav className="bottom-nav" aria-label={tr("Điều hướng nhanh")}>
        {tab("overview")}
        {tab("budgets")}
        {/* Spending is recorded most often, so its form opens at once and
            offers the other two kinds at its top. */}
        <Link
          {...record.link}
          className="bottom-nav-record"
          aria-busy={record.loading || undefined}
        >
          <span>
            {record.loading ? (
              <LoadingSpinner />
            ) : (
              <Plus size={24} aria-hidden="true" />
            )}
          </span>
          <span>{tr("Ghi")}</span>
        </Link>
        <button
          type="button"
          aria-haspopup="dialog"
          data-current={
            savingPages.some((slug) => pathname === `/${slug}`) || undefined
          }
          onClick={() => setSaving(true)}
        >
          <Sprout size={22} strokeWidth={1.7} aria-hidden="true" />
          <span>{tr("Tích lũy")}</span>
        </button>
      </nav>
      {record.dialog}
      {saving && (
        <Modal
          title={tr("Tích lũy")}
          size="confirm"
          onClose={() => setSaving(false)}
        >
          <ul className="sheet-choices">
            {savingPages.map((slug) => (
              <li key={slug}>
                <Link href={`/${slug}`} onClick={() => setSaving(false)}>
                  <span className="sheet-icon">
                    <ModuleIcon name={slug} size={22} />
                  </span>
                  <strong>{title(slug)}</strong>
                </Link>
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </>
  );
}

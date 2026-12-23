"use client";
import Link from "next/link";
import { useI18n } from "@/i18n/provider";
import { ModuleIcon } from "./module-icon";

/** What can be recorded today, the most frequent first. */
export const records = [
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

export function RecordChoices({ onChoose }: { onChoose: () => void }) {
  const { t: tr } = useI18n();
  return (
    <ul className="sheet-choices">
      {records.map((item) => (
        <li key={item.href}>
          <Link href={item.href} onClick={onChoose}>
            <span className="sheet-icon">
              <ModuleIcon name={item.icon} size={22} />
            </span>
            <span>
              <strong>{tr(item.title)}</strong>
              <small>{tr(item.hint)}</small>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

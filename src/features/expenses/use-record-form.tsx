"use client";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ComponentType,
  type MouseEvent,
} from "react";
import { useToast } from "@/components/toast";
import type { ExpenseView } from "@/domain/expenses/types";
import { useUser } from "@/features/profile/user-provider";
import { useI18n } from "@/i18n/provider";
import { safeReturnPath } from "@/lib/auth-return";
import { apiJSON, RequestError } from "./api";
import type { RecordDialog } from "./record-dialog";

/**
 * Opens "Vừa chi" over the page being read, which stays where it was. Chi tiêu
 * already has the figures and opens its own form, so there it is a plain link.
 *
 * Render `dialog` outside the bottom bar: the bar hides while a field has
 * focus, and a form inside it would lose what is being typed.
 */
export function useRecordForm() {
  const { t: tr } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const pathname = usePathname();
  // An open form belongs to the account that opened it.
  const owner = useUser().user?.id;
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<{
    Dialog: ComponentType<ComponentProps<typeof RecordDialog>>;
    view: ExpenseView;
    owner: string | undefined;
  } | null>(null);
  const page = useRef<string | null>(null);
  useEffect(() => {
    page.current = pathname;
    return () => {
      page.current = null;
    };
  }, [pathname]);

  async function open() {
    const from = page.current;
    setLoading(true);
    try {
      const [{ RecordDialog: Dialog }, view] = await Promise.all([
        import("./record-dialog"),
        apiJSON<ExpenseView>(""),
      ]);
      // The person has moved on; a form must not appear over another page.
      if (page.current === from) setForm({ Dialog, view, owner });
    } catch (error) {
      if (page.current !== from) return;
      if (error instanceof RequestError && error.status === 401)
        router.replace(
          `/login?next=${encodeURIComponent(safeReturnPath(from))}`,
        );
      else
        toast(
          "error",
          error instanceof RequestError
            ? error.message
            : tr("Chưa mở được form ghi. Kiểm tra kết nối rồi thử lại."),
          { label: tr("Thử lại"), run: () => void open() },
        );
    } finally {
      setLoading(false);
    }
  }
  function onClick(event: MouseEvent) {
    if (
      pathname === "/budgets" ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    if (!loading) void open();
  }
  return {
    link: { href: "/budgets?add=record", onClick },
    loading,
    dialog: form && form.owner === owner && (
      <form.Dialog view={form.view} onClose={() => setForm(null)} />
    ),
  };
}

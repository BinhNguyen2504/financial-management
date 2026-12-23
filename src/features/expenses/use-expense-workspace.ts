"use client";
import { previousMonth as monthBefore } from "@/domain/shared/month-compare";
import { validStringList } from "@/components/multi-select-filter";
import {
  defaultExpenseSort,
  sortExpenseRows,
  validExpenseSort,
  type ExpenseSort,
} from "./sort";
import { useViewState } from "@/components/use-view-state";

import { useI18n } from "@/i18n/provider";

import { useMoney } from "@/components/privacy";

import { useToast } from "@/components/toast";
import { useForegroundRefresh } from "@/components/use-foreground-refresh";

import { isBalancePending, moneyLeft } from "@/domain/expenses/balance";
import { vietnamClock } from "@/domain/expenses/engine";
import { listPurchases, type Purchase } from "@/domain/expenses/purchases";
import { summarize } from "@/domain/expenses/reports";
import type { ExpenseRow, ExpenseView } from "@/domain/expenses/types";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiJSON } from "./api";

import { type EditorMode } from "./editor-config";
import { isFunded, useFundedToggle } from "./use-funded-toggle";
import { sum } from "./format";
import { spendableJars, type QuickEntry } from "./use-quick-spend";

export function useExpenseWorkspace({ configured }: { configured: boolean }) {
  const { t: tr, locale } = useI18n("expenses");
  const toast = useToast();
  const money = useMoney();
  const [savedView, setView] = useState<ExpenseView | null>(null);
  const [year, setYear] = useViewState<number | null>(
    "expenses",
    "year",
    null,
    (v) =>
      v === null ||
      (typeof v === "number" && Number.isInteger(v) && v >= 2000 && v <= 2099),
  );
  const [month, setMonth] = useViewState<number | null>(
    "expenses",
    "month",
    null,
    (v) =>
      v === null ||
      (typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 12),
  );
  const [kind, setKind] = useViewState<string[]>(
    "expenses",
    "kinds",
    [],
    validStringList,
  );
  const [storedMethod, setMethod] = useViewState<string[]>(
    "expenses",
    "methods",
    [],
    validStringList,
  );
  const [storedGroup, setGroup] = useViewState<string[]>(
    "expenses",
    "groups",
    [],
    validStringList,
  );
  const [funded, setFunded] = useViewState<string[]>(
    "expenses",
    "funded",
    [],
    (v) =>
      validStringList(v) &&
      (v as string[]).every((item) => item === "funded" || item === "unfunded"),
  );
  const [inactive, setInactive] = useViewState("expenses", "inactive", false);
  const [sort, setSort] = useViewState<ExpenseSort>(
    "expenses",
    "sort",
    defaultExpenseSort,
    validExpenseSort,
  );
  const [tab, setTab] = useViewState<string>(
    "expenses",
    "tab",
    "month",
    (v) =>
      typeof v === "string" && ["month", "purchases", "reports"].includes(v),
  );
  const [editor, setEditor] = useState<EditorMode | null>(null);
  const [editorKey, setEditorKey] = useState(0);
  const [quick, setQuick] = useState<{
    jarId?: string;
    entry?: QuickEntry;
    switchable?: boolean;
  } | null>(null);
  /** Small dialogs of this page that are not editors. */
  const [asking, setAsking] = useState<
    { kind: "record" | "fixed" } | { kind: "remove"; purchase: Purchase } | null
  >(null);
  const [detailSelection, setDetail] = useState<ExpenseRow | null>(null);
  const [labelsOpen, setLabelsOpen] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(configured);
  const [needsLogin, setNeedsLogin] = useState(false);
  const requestId = useRef(0);
  const calendarYear = useRef<number | null>(null);
  const selectedYearRef = useRef(year);
  // eslint-disable-next-line react-hooks/refs -- Foreground callbacks need the selected year immediately without changing reload timing.
  selectedYearRef.current = year;
  const reload = useForegroundRefresh(
    useCallback(async () => {
      const id = ++requestId.current;
      setLoading(true);
      try {
        const next = await apiJSON<ExpenseView>("");
        if (id === requestId.current) {
          if (
            calendarYear.current !== null &&
            calendarYear.current !== next.currentYear &&
            selectedYearRef.current === calendarYear.current
          ) {
            setYear(next.currentYear);
            setMonth(Number(next.today.slice(5, 7)));
            setTab("month");
          }
          calendarYear.current = next.currentYear;
          setView(next);
          setNeedsLogin(false);
          setError("");
          setYear((y) => y ?? next.currentYear);
          setMonth((m) => m ?? Number(next.today.slice(5, 7)));
        }
        return next;
      } catch (e) {
        if (id === requestId.current) {
          const auth =
            e instanceof Error && "code" in e && e.code === "UNAUTHENTICATED";
          if (auth) {
            setNeedsLogin(true);
            setView(null);
            setEditor(null);
            setQuick(null);
            setAsking(null);
            setDetail(null);
          }
          setError(
            e instanceof Error
              ? e.message
              : tr("Không thể tải dữ liệu. Vui lòng thử lại."),
          );
        }
        throw e;
      } finally {
        if (id === requestId.current) setLoading(false);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps -- Locale changes must not recreate the request controller or trigger a data reload.
    }, []),
    configured,
  );
  useEffect(() => {
    if (!configured) return;
    void reload().catch(() => {});
    return () => {
      // eslint-disable-next-line react-hooks/exhaustive-deps -- Invalidate the latest request sequence on cleanup, including requests started after mount.
      requestId.current++;
    };
  }, [configured, reload]);
  useEffect(() => {
    if (!configured || !savedView) return;
    const nextMidnight =
      new Date(`${savedView.today}T00:00:00+07:00`).getTime() + 86400000;
    const timer = window.setTimeout(
      () => void reload().catch(() => {}),
      Math.min(86400000, Math.max(1000, nextMidnight - Date.now() + 1000)),
    );
    return () => window.clearTimeout(timer);
  }, [configured, savedView, reload]);
  function openEditor(next: EditorMode) {
    setEditor(next);
    setEditorKey((k) => k + 1);
  }
  function acceptView(next: ExpenseView) {
    requestId.current++;
    if (
      calendarYear.current !== null &&
      calendarYear.current !== next.currentYear &&
      selectedYearRef.current === calendarYear.current
    ) {
      setYear(next.currentYear);
      setMonth(Number(next.today.slice(5, 7)));
      setTab("month");
    }
    calendarYear.current = next.currentYear;
    setView(next);
    setYear((y) => y ?? next.currentYear);
    setMonth((m) => m ?? Number(next.today.slice(5, 7)));
    setError("");
    setNeedsLogin(false);
    setLoading(false);
  }
  const fundedToggle = useFundedToggle({
    view: savedView,
    acceptView,
    reload,
  });
  // Marks still being saved are already visible; dialogs start from savedView.
  const view = fundedToggle.shown;
  async function saved(next?: ExpenseView) {
    if (editor?.mode === "deleteJar") setDetail(null);
    setEditor(null);
    setQuick(null);
    setAsking(null);
    setNotice("");
    if (next) {
      acceptView(next);
      return;
    }
    try {
      await reload();
    } catch {
      setNotice(
        tr("Đã lưu thay đổi. Chưa tải lại được dữ liệu; hãy thử tải lại."),
      );
      toast("warning", tr("Đã lưu thay đổi nhưng chưa tải lại được dữ liệu."));
    }
  }
  const currentYear =
    view?.currentYear ?? Number(vietnamClock().today.slice(0, 4));
  const selectedYear = year ?? currentYear;
  const selectedMonth = `${selectedYear}-${String(month ?? 1).padStart(2, "0")}`;
  const period = view?.book?.years.find((y) => y.year === selectedYear);
  const outsideYears =
    !!view?.book &&
    (selectedYear < Number(view.book.start.slice(0, 4)) ||
      selectedYear > currentYear);
  const readonly = outsideYears || Boolean(period?.closedAt);
  const yearRows =
    view?.rows.filter((r) => r.month.startsWith(String(selectedYear))) ?? [];
  const methods = [...new Set(yearRows.map((r) => r.method))].sort();
  const groups = [
    ...new Set(yearRows.map((r) => r.group).filter(Boolean)),
  ].sort();
  // A stored choice that no longer exists (renamed or removed label, another year) must not keep
  // filtering invisibly, so only the values still on offer count. The stored list itself is untouched.
  const method = storedMethod.filter((item) => methods.includes(item));
  const group = storedGroup.filter((item) => groups.includes(item));
  const monthRows =
    view?.rows.filter(
      (r) =>
        r.month === selectedMonth &&
        (!kind.length || kind.includes(r.kind)) &&
        (!method.length || method.includes(r.method)) &&
        (!group.length || group.includes(r.group)) &&
        (inactive || r.active),
    ) ?? [];
  // Counts ignore the funded filter itself so each option shows what it would reveal.
  const fundedCounts = {
    funded: monthRows.filter(isFunded).length,
    unfunded: monthRows.filter((r) => !isFunded(r)).length,
  };
  const inputs = view?.book?.inputs ?? [];
  const balancePending = (row: ExpenseRow) => isBalancePending(row, inputs);
  const rows = sortExpenseRows(
    monthRows.filter(
      (r) =>
        !funded.length || funded.includes(isFunded(r) ? "funded" : "unfunded"),
    ),
    sort,
    locale,
    balancePending,
  );
  const filtered =
    kind.length > 0 ||
    method.length > 0 ||
    group.length > 0 ||
    funded.length > 0 ||
    inactive;
  // Removing one needs the stored history, not marks still being saved.
  const allPurchases = useMemo(
    () =>
      savedView?.book
        ? listPurchases(savedView.book, savedView.today, savedView.rows)
        : [],
    [savedView],
  );
  const shownJars = new Set(rows.map((r) => r.jarId));
  const monthJars = view?.rows.filter((r) => r.month === selectedMonth) ?? [];
  const purchases = allPurchases.filter(
    (p) =>
      p.date.startsWith(selectedMonth) && (!filtered || shownJars.has(p.jarId)),
  );
  const detail = detailSelection
    ? (view?.rows.find(
        (r) =>
          r.jarId === detailSelection.jarId &&
          r.month === detailSelection.month,
      ) ?? detailSelection)
    : null;
  const archivedTotals =
    selectedYear < currentYear ? summarize(yearRows, () => "year")[0] : null;
  const archivedMonths =
    selectedYear < currentYear ? summarize(yearRows, (r) => r.month) : [];
  // Same figures as the rows below: a jar nobody recorded spending for still
  // holds its money. Reports and next month keep the engine's own convention.
  const totals = {
    target: sum(rows.map((r) => r.target)),
    required: sum(rows.map((r) => r.required)),
    spent: sum(rows.map((r) => (balancePending(r) ? "0" : r.spent))),
    left: sum(rows.map((r) => moneyLeft(r, balancePending(r)))),
    /** The same total split by jar kind; Overview shows only the monthly part. */
    monthlyLeft: sum(
      rows
        .filter((r) => r.kind === "monthly")
        .map((r) => moneyLeft(r, balancePending(r))),
    ),
    accumulationLeft: sum(
      rows
        .filter((r) => r.kind !== "monthly")
        .map((r) => moneyLeft(r, balancePending(r))),
    ),
    kinds: new Set(rows.map((r) => r.kind)).size,
  };
  // Last month's spending as a reference line, for the whole list only (a
  // filtered list covers some jars, so it would not compare like with like).
  const previousMonth = monthBefore(selectedMonth);
  const previousRows = filtered
    ? []
    : (view?.rows.filter((r) => r.month === previousMonth && r.active) ?? []);
  const previousSpent = previousRows.length
    ? sum(previousRows.map((r) => (balancePending(r) ? "0" : r.spent)))
    : null;
  const currentMonth = !!view && selectedMonth === view.today.slice(0, 7);
  const future = view ? selectedMonth > view.today.slice(0, 7) : false;
  const funding = sum(
    rows.map((r) => (BigInt(r.funding) + BigInt(r.extra)).toString()),
  );
  return {
    allPurchases,
    purchases,
    monthJars,
    /** Spent by exactly the jars whose purchases are listed. */
    listedSpent: sum(
      (filtered ? rows : monthJars).map((r) =>
        balancePending(r) ? "0" : r.spent,
      ),
    ),
    asking,
    setAsking,
    quick,
    setQuick,
    currentMonth,
    canSpend:
      currentMonth && !readonly && !!view && !!spendableJars(view).length,
    inputOf: (row: ExpenseRow) =>
      inputs.find((i) => i.jarId === row.jarId && i.month === row.month),
    balancePending,
    pendingCount: rows.filter(balancePending).length,
    acceptView,
    tr,
    view,
    savedView,
    setLabelsOpen,
    readonly,
    openEditor,
    configured,
    loading,
    notice,
    error,
    needsLogin,
    reload,
    outsideYears,
    selectedYear,
    locale,
    currentYear,
    setYear,
    setMonth,
    setMethod,
    setGroup,
    setTab,
    month,
    tab,
    archivedTotals,
    previousMonth,
    previousSpent,
    money,
    archivedMonths,
    kind,
    setKind,
    filtered,
    sort,
    setSort,
    method,
    methods,
    group,
    groups,
    inactive,
    setInactive,
    funded,
    setFunded,
    fundedCounts,
    fundedToggle,
    selectedMonth,
    totals,
    future,
    funding,
    rows,
    setDetail,
    editor,
    editorKey,
    setEditor,
    saved,
    detail,
    yearRows,
    labelsOpen,
  };
}

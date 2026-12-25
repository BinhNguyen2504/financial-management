"use client";
import { settlementWallet } from "@/domain/investments/portfolios";
import { generationOf } from "@/lib/data-generation";
import { buildInvestmentAction } from "./editor-action";

import { useI18n } from "@/i18n/provider";
import type { CommandResult } from "@/application/investments";

import { focusFirstInvalid } from "@/components/form-feedback";

import { useMoney, useMoneyHidden } from "@/components/privacy";
import { useToast } from "@/components/toast";
import {
  sentAmount,
  useKeepUnconfirmed,
  useSaveOutcome,
} from "@/components/unconfirmed-save";
import { notSent, wasRefused } from "@/lib/save-outcome";
import {
  activeTransactions,
  replay,
  ruleAt,
} from "@/domain/investments/engine";
import {
  type InvestmentAction,
  type InvestmentCommand,
  type InvestmentTransaction,
} from "@/domain/investments/schema";
import type { InvestmentView } from "@/domain/investments/types";

import { comparable, normalizedMoneyFields } from "@/lib/form-values";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ZodError } from "zod";
import { userFacingError } from "@/i18n/user-facing-errors";
import { investmentFieldErrors } from "./editor-errors";
import { InvestmentAPIError, investmentsJSON } from "./api";
import { transactionNames, type EditorMode } from "./editor-config";
import {
  isWalletKind,
  portfolioIdOf,
  selectionForCategory,
  selectionForKind,
} from "./transaction-selection";
export function useInvestmentEditor({
  mode,
  view: initial,
  refresh,
  onSaved,
  onClose,
}: {
  mode: EditorMode;
  view: InvestmentView;
  refresh: () => Promise<InvestmentView>;
  onSaved: (view?: InvestmentView) => void;
  onClose: () => void;
}) {
  const router = useRouter();
  const { t: tr, config: localize } = useI18n("investments");
  const localizedTransactionNames = localize(transactionNames);
  const toast = useToast();
  const { setOffline, uncertain, setUncertain, notice } = useSaveOutcome();
  const keepUnconfirmed = useKeepUnconfirmed();
  const generation = useRef(generationOf(initial)).current;
  const [view, setView] = useState(initial),
    hidden = useMoneyHidden(),
    money = useMoney();
  const old = "transaction" in mode ? mode.transaction : null;
  const category = initial.book?.categories.find(
    (c) => c.id === mode.categoryId,
  );
  const originalId = useRef(old?.id ?? crypto.randomUUID()),
    entityId = useRef(crypto.randomUUID());
  const rule = category ? ruleAt(category, view.today) : null;
  // A category with nothing recorded starts from what it already holds.
  const fresh =
    !!category &&
    !initial.book?.revisions.some(
      (r) => r.transaction?.categoryId === category.id,
    );
  const presetKind: InvestmentTransaction["kind"] | undefined =
    old?.kind ??
    ("kind" in mode ? mode.kind : undefined) ??
    (mode.type === "transaction" && fresh
      ? category.kind === "investment"
        ? "openingInvestment"
        : "openingCash"
      : undefined);
  const [f, setF] = useState<Record<string, string>>({
    date:
      old?.date ??
      (!old && presetKind?.startsWith("opening")
        ? category?.start
        : view.today) ??
      view.today,
    start: view.today,
    categoryId: old?.categoryId ?? mode.categoryId ?? "",
    portfolioId: portfolioIdOf(
      initial.book,
      old?.categoryId ?? mode.categoryId ?? "",
    ),
    cashCategoryId:
      "cashCategoryId" in (old ?? {})
        ? ((old as { cashCategoryId: string | null }).cashCategoryId ?? "")
        : settlementWallet(initial.book, mode.categoryId, initial.today),
    transactionKind: presetKind ?? "buy",
    kind:
      category?.kind ??
      ("parentCategoryId" in mode && mode.parentCategoryId
        ? "cash"
        : "investment"),
    parentCategoryId:
      category?.parentCategoryId ??
      ("parentCategoryId" in mode ? (mode.parentCategoryId ?? "") : ""),
    name: rule?.name ?? "",
    emoji: rule?.emoji ?? "🌱",
    description: rule?.description ?? "",
    amount: "",
    fee: "0",
    tax: "0",
    cost: "",
    value: "",
    openingCost: "",
    openingValue: "",
    note: old?.note ?? "",
    counterparty: old?.counterparty ?? "",
    reason: "",
    ...(old
      ? Object.fromEntries(
          Object.entries(old).filter(([, v]) => typeof v === "string"),
        )
      : {}),
  });
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [fieldErrors, setFieldErrors] = useState<Record<string, string>>({}),
    [conflict, setConflict] = useState(false);
  const [preview, setPreview] = useState<{
    command: InvestmentCommand;
    result: CommandResult;
  } | null>(null);
  const pending = useRef<InvestmentCommand | null>(null),
    errorRef = useRef<HTMLDivElement>(null);
  const draft = comparable({ ...normalizedMoneyFields(f), reason: undefined });
  const [originalDraft] = useState(draft);
  const unchanged =
    (mode.type === "configure" || mode.type === "revise") &&
    draft === originalDraft;
  const set = (key: string, value: string) => {
    setF((s) => {
      const selection = {
        categoryId: s.categoryId,
        cashCategoryId: s.cashCategoryId,
        portfolioId: s.portfolioId,
      };
      return {
        ...s,
        [key]: value,
        ...(key === "transactionKind"
          ? selectionForKind(
              view.book,
              value as InvestmentTransaction["kind"],
              selection,
              s.date,
            )
          : {}),
        ...(key === "categoryId"
          ? selectionForCategory(
              view.book,
              s.transactionKind as InvestmentTransaction["kind"],
              value,
              selection,
              s.date,
            )
          : {}),
      };
    });
    setPreview(null);
    setError("");
    setFieldErrors((previous) => {
      const next = { ...previous };
      delete next[key];
      if (key === "transactionKind") {
        delete next.categoryId;
        delete next.cashCategoryId;
      }
      return next;
    });
  };
  const categories = view.book?.categories ?? [],
    kind = f.transactionKind as InvestmentTransaction["kind"];
  const financial = mode.type === "transaction" || mode.type === "revise";
  const title =
    mode.type === "create"
      ? tr("Thêm khoản đầu tư")
      : mode.type === "configure"
        ? tr("Sửa khoản đầu tư")
        : mode.type === "archive"
          ? tr("Xóa / lưu trữ khoản đầu tư")
          : mode.type === "restore"
            ? tr("Khôi phục khoản đầu tư")
            : mode.type === "cancel"
              ? tr("Hủy giao dịch")
              : tr("Ghi giao dịch");
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const formId = useId();
  function close() {
    if (busy) return;
    if (uncertain) {
      const sent = pending.current!;
      keepUnconfirmed(() => send(sent), {
        what: title,
        amount: sentAmount(sent),
      });
      onClose();
      return;
    }
    // Invalid numeric text stays inside LocalizedInput rather than canonical f.
    const invalidDraft = document
      .getElementById(formId)
      ?.querySelector('input[data-number-invalid="true"]');
    if (draft === originalDraft && !f.reason.trim() && !invalidDraft) onClose();
    else setConfirmDiscard(true);
  }
  const isCash = isWalletKind(kind);
  const eligible = categories.filter(
    (c) =>
      c.kind === (isCash ? "cash" : "investment") &&
      !!ruleAt(c, f.date)?.active,
  );
  function action(): InvestmentAction {
    return buildInvestmentAction({
      mode,
      entityId: entityId.current,
      fields: f,
      old,
      originalId: originalId.current,
      kind,
    });
  }
  // Creating a category or adding this month's cash changes one figure the form
  // already shows. Everything else still goes through a comparison first.
  const direct =
    mode.type === "create" ||
    (mode.type === "transaction" &&
      ["openingCash", "deposit"].includes(kind) &&
      f.date.slice(0, 7) === view.today.slice(0, 7));
  const send = (command: InvestmentCommand) =>
    investmentsJSON<{ view?: InvestmentView }>(
      `/commands?return=view&asOf=${initial.state.asOf ?? initial.today}`,
      command,
      generation,
    );
  async function submit() {
    if (unchanged) return;
    if (hidden) {
      setError(tr("Hãy hiện tiền để kiểm tra trước khi lưu."));
      return;
    }
    setBusy(true);
    setError("");
    setOffline(false);
    let writing = false;
    try {
      const a = action();
      const command =
        pending.current &&
        JSON.stringify(pending.current.action) === JSON.stringify(a)
          ? pending.current
          : {
              id: crypto.randomUUID(),
              expectedVersion: view.book?.version ?? 0,
              action: a,
            };
      pending.current = command;
      if (!direct && (!preview || preview.command.id !== command.id))
        setPreview({
          command,
          result: await investmentsJSON<CommandResult>(
            "/preview",
            command,
            generation,
          ),
        });
      else {
        writing = true;
        const result = await send(command);
        toast(
          "success",
          command.action.type === "createCategory"
            ? tr("Đã thêm khoản đầu tư {0}.", { 0: command.action.name })
            : tr("Đã lưu thay đổi."),
        );
        onSaved(result.view);
      }
    } catch (e) {
      if (e instanceof InvestmentAPIError && e.status === 401) {
        router.replace("/login?next=%2Finvestments");
        return;
      }
      if (notSent(e)) {
        setOffline(true);
        return;
      }
      const unknownWrite =
        writing &&
        (!(e instanceof InvestmentAPIError) ||
          ![400, 401, 403, 409, 415, 422].includes(e.status));
      if (unknownWrite) {
        setUncertain(true);
        return;
      }
      // A clear refusal also answers an earlier attempt that got no reply.
      if (wasRefused(e)) setUncertain(false);
      const fields =
        e instanceof ZodError
          ? investmentFieldErrors(e.issues, f)
          : e instanceof InvestmentAPIError
            ? e.fieldErrors
            : undefined;
      const message =
        fields && Object.keys(fields).length
          ? tr("Kiểm tra các trường được đánh dấu.")
          : userFacingError(
              e instanceof Error ? e.message : tr("Không thể lưu."),
            );
      setFieldErrors(fields ?? {});
      setError(message);
      setConflict(
        e instanceof InvestmentAPIError && e.code === "VERSION_CONFLICT",
      );
      focusFirstInvalid(
        document.querySelector(
          ".expense-dialog[open]:not([inert]) .dialog-body",
        ),
        errorRef.current,
      );
      // Input problems are shown beside the fields and in the summary; a
      // floating message would only cover them.
      if (!(fields && Object.keys(fields).length)) toast("error", tr(message));
    } finally {
      setBusy(false);
    }
  }
  function sellAll() {
    if (!view.book || !f.categoryId) return;
    try {
      const root = old?.id;
      const b = {
        ...view.book,
        revisions: root
          ? view.book.revisions.filter((r) => r.rootId !== root)
          : view.book.revisions,
      };
      // Exclude later transactions on the same date when revising an existing sale.
      const sequence = root
        ? activeTransactions(view.book).find((r) => r.transaction.id === root)!
            .sequence - 1
        : Infinity;
      const p = replay(b, f.date, sequence).positions.find(
        (p) => p.id === f.categoryId,
      );
      if (p) {
        set("cost", p.cost);
        set("value", "0");
      }
    } catch {
      setError(
        tr(
          "Không thể tính vốn tại ngày này. Hãy nhập giá vốn bán và xem trước để kiểm tra.",
        ),
      );
    }
  }
  const reloadAfterConflict = async () => {
    setBusy(true);
    try {
      setView(await refresh());
      setUncertain(false);
      pending.current = null;
      setPreview(null);
      setConflict(false);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : tr("Chưa tải được dữ liệu."));
    } finally {
      setBusy(false);
    }
  };
  return {
    hidden,
    f,
    set,
    view,
    fieldErrors,
    tr,
    eligible,
    title,
    close,
    confirmDiscard,
    continueEditing: () => setConfirmDiscard(false),
    discard: onClose,
    invalidatePreview: () => setPreview(null),
    busy,
    uncertain,
    notice,
    mode,
    formId,
    conflict,
    unchanged,
    direct,
    preview,
    submit,
    kind,
    error,
    errorRef,
    financial,
    localizedTransactionNames,
    sellAll,
    categories,
    money,
    setBusy,
    setView,
    refresh,
    setPreview,
    setConflict,
    setError,
    reloadAfterConflict,
  };
}

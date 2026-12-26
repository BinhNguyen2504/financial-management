"use client";
import { useDiscardChanges } from "@/components/discard-changes";
import { generationOf } from "@/lib/data-generation";
import { buildFundAction } from "./editor-action";
import { focusInvalidNumber } from "@/components/localized-input";

import { useI18n } from "@/i18n/provider";
import type { FundView } from "@/domain/funds/types";
import type { FundCommandResult } from "@/application/funds";
import { focusFirstInvalid } from "@/components/form-feedback";

import { useMoney, useMoneyHidden } from "@/components/privacy";
import { useToast } from "@/components/toast";
import {
  sentAmount,
  useKeepUnconfirmed,
  useSaveOutcome,
} from "@/components/unconfirmed-save";
import { notSent, wasRefused } from "@/lib/save-outcome";
import { useVisualTheme, writePreference } from "@/components/ui-preferences";
import { vietnamClock } from "@/domain/shared/clock";
import { useUser } from "@/features/profile/user-provider";
import { visualThemes } from "@/components/visual-theme";
import { selectLiving } from "@/domain/funds/engine";
import {
  fundIds,
  multipliersSchema,
  type FundAction,
  type FundCommand,
  type FundId,
} from "@/domain/funds/schema";

import { fieldErrorsFromIssues } from "@/lib/field-errors";
import { comparable, normalizeInteger } from "@/lib/form-values";

import { useId, useRef, useState } from "react";
import { z } from "zod";
import { FundAPIError, fundsJSON } from "./api";
import { fundNames, localDateTime } from "./content";
import { type Props } from "./editor-config";
export function useFundEditor({
  mode,
  view: initial,
  refresh,
  onSaved,
  onClose,
  onAuthLost,
}: Props) {
  const { t: tr, locale, config: localize } = useI18n("funds");
  const toast = useToast();
  const { user } = useUser();
  const { setOffline, uncertain, setUncertain, notice } = useSaveOutcome();
  const keepUnconfirmed = useKeepUnconfirmed();
  const generation = useRef(generationOf(initial)).current;
  const [view, setView] = useState(initial),
    config = initial.book?.configurations.at(-1),
    old = "transaction" in mode ? mode.transaction : null;
  const location =
    mode.type === "location"
      ? initial.book?.locations.find((l) => l.id === mode.id)
      : null;
  const entity = useRef(old?.id ?? location?.id ?? crypto.randomUUID()),
    hidden = useMoneyHidden(),
    money = useMoney(),
    id = useId();
  const ownPlace = initial.book?.locations.find((l) => l.active && !l.savings);
  const [f, setF] = useState({
    source: (location?.savings ? "savings" : "own") as "own" | "savings",
    categoryId: location?.savings?.categoryId ?? "",
    name: location?.name ?? "",
    active: location?.active ?? true,
    kind:
      old?.kind ??
      (mode.type === "transaction" ? mode.kind : undefined) ??
      "deposit",
    fundId:
      old?.fundId ??
      location?.savings?.fundId ??
      (mode.type === "transaction" || mode.type === "location"
        ? mode.fundId
        : undefined) ??
      "emergency",
    locationId: old?.locationId ?? ownPlace?.id ?? "",
    toFundId: old?.kind === "transfer" ? old.toFundId : "rainy_day",
    toLocationId:
      old?.kind === "transfer" ? old.toLocationId : (ownPlace?.id ?? ""),
    amount: old?.amount ?? "",
    occurredAt: localDateTime(old?.occurredAt ?? initial.now),
    note: old?.note ?? "",
    reason: "",
  });
  const [jarIds, setJarIds] = useState(
      config?.living.items.map((i) => i.jarId) ?? [],
    ),
    [multipliers, setMultipliers] = useState(
      config?.multipliers ?? { emergency: "", rainy_day: "0", sinking: "0" },
    ),
    [priority, setPriority] = useState<FundId[]>(
      config?.priority ?? [...fundIds],
    ),
    [applyLiving, setApplyLiving] = useState(!config || initial.sourceChanged),
    [step, setStep] = useState(0);
  // Kept apart from the value: typing "0,5" passes through "0".
  const [usedFunds, setUsedFunds] = useState({
    emergency: true,
    rainy_day: !!config && config.multipliers.rainy_day !== "0",
    sinking: !!config && config.multipliers.sinking !== "0",
  });
  const [customMonths, setCustomMonths] = useState(
    !!config && !["3", "6", "9"].includes(config.multipliers.emergency),
  );
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [fieldErrors, setFieldErrors] = useState<Record<string, string>>({}),
    [conflict, setConflict] = useState(false),
    [preview, setPreview] = useState<{
      command: FundCommand;
      result: FundCommandResult;
    } | null>(null);
  const pending = useRef<FundCommand | null>(null),
    errorRef = useRef<HTMLDivElement>(null);
  const draft = comparable({
    ...f,
    amount: normalizeInteger(f.amount),
    reason: undefined,
    jarIds: [...jarIds].sort(),
    multipliers,
    priority,
    applyLiving,
  });
  const [originalDraft] = useState(draft);
  const unchanged =
    ((mode.type === "location" && !!location) ||
      mode.type === "revise" ||
      (mode.type === "configure" && !!config && !initial.sourceChanged)) &&
    draft === originalDraft;
  const theme = useVisualTheme();
  const title =
    mode.type === "configure"
      ? config
        ? tr("Điều chỉnh Quỹ an toàn")
        : localize(visualThemes)[theme].copy.configureFunds
      : mode.type === "location"
        ? location
          ? tr("Sửa nơi giữ tiền")
          : tr("Thêm nơi giữ tiền")
        : mode.type === "cancel"
          ? tr("Hủy giao dịch")
          : mode.type === "revise"
            ? tr("Sửa giao dịch")
            : tr("Ghi giao dịch");
  function invalidate() {
    setPreview(null);
    pending.current = null;
    setError("");
    setFieldErrors({});
    setConflict(false);
  }
  function set<K extends keyof typeof f>(key: K, value: (typeof f)[K]) {
    setF((s) => ({ ...s, [key]: value }));
    invalidate();
  }
  function report(e: unknown) {
    const message =
      e instanceof z.ZodError || (e instanceof FundAPIError && e.fieldErrors)
        ? tr("Kiểm tra các trường được đánh dấu.")
        : e instanceof Error
          ? e.message
          : tr("Chưa hoàn tất. Hãy thử lại.");
    if (e instanceof z.ZodError) {
      setFieldErrors(fieldErrorsFromIssues(e.issues, true));
    } else if (e instanceof FundAPIError && e.fieldErrors) {
      setFieldErrors(e.fieldErrors);
    }
    setError(message);
    focusFirstInvalid(
      document.querySelector(".expense-dialog[open]:not([inert]) .dialog-body"),
      errorRef.current,
    );
    // Input problems are shown beside the fields and in the summary; a
    // floating message would only cover them.
    if (!(
      e instanceof z.ZodError ||
      (e instanceof FundAPIError && e.fieldErrors)
    ))
      toast("error", message);
  }
  const setMonths = (fund: FundId, value: string) => {
    setMultipliers((s) => ({ ...s, [fund]: value }));
    invalidate();
  };
  const setUsed = (fund: FundId, used: boolean) => {
    setUsedFunds((s) => ({ ...s, [fund]: used }));
    setMonths(fund, used ? "" : "0");
  };
  const activeFunds = priority.filter((fund) => usedFunds[fund]);
  // Order only matters once there is more than one fund to fill.
  const lastStep = activeFunds.length > 1 ? 2 : 1;
  function move(fund: FundId, delta: number) {
    const other = activeFunds[activeFunds.indexOf(fund) + delta];
    setPriority((s) =>
      s.map((id) => (id === fund ? other : id === other ? fund : id)),
    );
    invalidate();
  }
  // The first setup shows its amounts while choosing and has nothing to compare.
  const direct = mode.type === "configure" && !config;
  function action(): FundAction {
    return buildFundAction({
      mode,
      entity: entity.current,
      jarIds,
      multipliers,
      priority,
      applyLiving,
      view,
      fields: f,
      tr,
      old,
    });
  }
  const send = (command: FundCommand) =>
    fundsJSON<{ view?: FundView }>(
      "/commands?return=view",
      command,
      generation,
    );
  async function submit() {
    if (focusInvalidNumber(document.getElementById(`${id}-fields`))) return;
    if (hidden || !checkMonths()) return;
    setBusy(true);
    setError("");
    setOffline(false);
    let writing = false;
    try {
      const command = pending.current ?? {
        id: crypto.randomUUID(),
        expectedVersion: view.book?.version ?? 0,
        action: action(),
      };
      pending.current = command;
      if (!direct && !preview)
        setPreview({
          command,
          result: await fundsJSON<FundCommandResult>(
            "/preview",
            command,
            generation,
          ),
        });
      else {
        writing = true;
        const result = await send(command);
        toast("success", tr("Đã lưu thay đổi."));
        // The daily note acknowledges it; only the day is kept, no amount.
        if (mode.type === "transaction" && f.kind === "deposit")
          writePreference(
            `fm-note-funded:${user?.id ?? ""}`,
            vietnamClock().today,
          );
        onSaved(result.view);
      }
    } catch (e) {
      if (e instanceof FundAPIError && e.status === 401) {
        onAuthLost();
        return;
      }
      if (notSent(e)) {
        setOffline(true);
        return;
      }
      const unknownWrite =
        writing &&
        (!(e instanceof FundAPIError) ||
          ![400, 401, 403, 409, 415, 422].includes(e.status));
      if (unknownWrite) {
        setUncertain(true);
        return;
      }
      // A clear refusal also answers an earlier attempt that got no reply.
      if (wasRefused(e)) setUncertain(false);
      report(e);
      setConflict(
        e instanceof FundAPIError &&
          ["VERSION_CONFLICT", "EXPENSE_VERSION_CONFLICT"].includes(e.code),
      );
    } finally {
      setBusy(false);
    }
  }
  /** A fund that is switched on needs a real number of months. */
  function checkMonths() {
    if (mode.type !== "configure" || step === 0) return true;
    if (!multipliers.emergency) {
      const message = tr("Chọn số tháng bạn muốn đủ sống.");
      setFieldErrors({ emergency: message });
      setError(message);
      return false;
    }
    const entered = Object.fromEntries(
      fundIds.map((fund) => [
        fund,
        usedFunds[fund] && multipliers[fund] === "0" ? "" : multipliers[fund],
      ]),
    );
    const checked = z
      .object({ multipliers: multipliersSchema })
      .safeParse({ multipliers: entered });
    if (!checked.success) report(checked.error);
    return checked.success;
  }
  function next() {
    if (focusInvalidNumber(document.getElementById(`${id}-fields`))) return;
    try {
      if (step === 0) {
        if (applyLiving || !config) selectLiving(view.source, jarIds);
        else if (!jarIds.length) throw new Error(tr("Chọn hũ sinh hoạt."));
      }
      if (step === 1 && !checkMonths()) return;
      setStep((s) => s + 1);
      setError("");
      setFieldErrors({});
    } catch (e) {
      report(e);
    }
  }
  const fieldId = (key: string) => `${id}-${key.replaceAll(".", "-")}`;
  let livingTotal = config?.living.total ?? "0";
  if (applyLiving) {
    try {
      livingTotal = selectLiving(view.source, jarIds).total;
    } catch {
      livingTotal = "0";
    }
  }
  const options = [
    ...view.source.items,
    ...(config?.living.items.filter(
      (i) => !view.source.items.some((j) => j.jarId === i.jarId),
    ) ?? []),
  ];
  const changedFundRows = preview
    ? preview.result.after.funds.flatMap((after) => {
        const before = preview.result.before.funds.find(
          (item) => item.id === after.id,
        );
        if (!before) return [];
        return [
          {
            label: tr("{0} · Số dư", { 0: tr(fundNames[after.id]) }),
            before: before.balance,
            after: after.balance,
          },
          {
            label: tr("{0} · Mục tiêu", { 0: tr(fundNames[after.id]) }),
            before: before.target,
            after: after.target,
          },
        ].filter((row) => row.before !== row.after);
      })
    : [];
  const changedLocationRows = preview
    ? Object.keys({
        ...preview.result.before.balances,
        ...preview.result.after.balances,
      }).flatMap((key) => {
        const before = preview.result.before.balances[key] ?? "0";
        const after = preview.result.after.balances[key] ?? "0";
        if (before === after) return [];
        const [fund, locationId] = key.split(":");
        return [
          {
            label: `${tr(fundNames[fund as FundId])} · ${view.book?.locations.find((item) => item.id === locationId)?.name ?? (mode.type === "location" ? f.name : tr("Nơi giữ tiền"))}`,
            before,
            after,
          },
        ];
      })
    : [];
  const reloadAfterConflict = async () => {
    setBusy(true);
    try {
      setView(await refresh());
      setUncertain(false);
      invalidate();
    } catch (e) {
      if (e instanceof FundAPIError && e.status === 401) onAuthLost();
      else report(e);
    } finally {
      setBusy(false);
    }
  };
  const { close, discardConfirmation } = useDiscardChanges(
    draft !== originalDraft || !!f.reason,
    busy,
    onClose,
    id,
    uncertain
      ? () => {
          const sent = pending.current!;
          keepUnconfirmed(() => send(sent), {
            what: title,
            amount: sentAmount(sent),
          });
        }
      : undefined,
  );
  return {
    fieldErrors,
    fieldId,
    f,
    tr,
    set,
    hidden,
    view,
    title,
    onClose: close,
    discardConfirmation,
    busy,
    uncertain,
    notice,
    mode,
    step,
    preview,
    setStep,
    next,
    conflict,
    unchanged,
    submit,
    error,
    errorRef,
    setBusy,
    setView,
    refresh,
    invalidate,
    onAuthLost,
    report,
    id,
    config,
    applyLiving,
    setApplyLiving,
    setJarIds,
    options,
    jarIds,
    money,
    livingTotal,
    multipliers,
    setMonths,
    usedFunds,
    setUsed,
    customMonths,
    setCustomMonths: (custom: boolean) => {
      setCustomMonths(custom);
      invalidate();
    },
    activeFunds,
    lastStep,
    move,
    direct,
    location,
    localize,
    old,
    locale,
    changedFundRows,
    changedLocationRows,
    reloadAfterConflict,
  };
}

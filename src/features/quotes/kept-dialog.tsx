"use client";

import { Plus, Trash2 } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Modal } from "@/components/modal";
import { useI18n } from "@/i18n/provider";
import type { Note } from "./catalog";
import {
  cleanOwnNote,
  OWN_NOTE_LENGTH,
  OWN_NOTE_LIMIT,
  savedNotes,
  type Kept,
} from "./kept";

/** Write a note, and read or remove what is kept. The unfinished text belongs
 * to the caller, so closing the dialog does not lose it. */
export function KeptNotesDialog({
  kept,
  onChange,
  draft,
  onDraft,
  onClose,
}: {
  kept: Kept;
  onChange: (next: Kept) => void;
  draft: string;
  onDraft: (text: string) => void;
  onClose: () => void;
}) {
  const { t, locale } = useI18n("overview");
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const undo = useRef<HTMLButtonElement>(null);
  const [before, setBefore] = useState<Kept | null>(null);
  const text = cleanOwnNote(draft);
  const full = kept.own.length >= OWN_NOTE_LIMIT;
  const saved = savedNotes(kept);
  function add() {
    if (!text || full) return;
    onChange({
      ...kept,
      own: [{ id: `own-${crypto.randomUUID()}`, text }, ...kept.own],
    });
    onDraft("");
    setBefore(null);
    field.current?.focus();
  }
  function remove(next: Kept) {
    setBefore(kept);
    onChange(next);
    // The pressed button is gone; the way back takes its place.
    requestAnimationFrame(() => undo.current?.focus());
  }
  const row = (note: Note, own: boolean) => (
    <li key={note.id}>
      <span lang={own ? undefined : locale}>{note[locale]}</span>
      <button
        type="button"
        className="expense-secondary"
        aria-label={t("Bỏ câu: {0}", { 0: note[locale] })}
        onClick={() =>
          remove(
            own
              ? { ...kept, own: kept.own.filter((n) => n.id !== note.id) }
              : { ...kept, saved: kept.saved.filter((n) => n !== note.id) },
          )
        }
      >
        <Trash2 size={18} aria-hidden="true" />
      </button>
    </li>
  );
  return (
    <Modal
      title={t("Câu của bạn")}
      description={t(
        "Câu bạn viết hoặc lưu sẽ hiện lại thường hơn. Chỉ giữ trên trình duyệt này, không nằm trong bản sao lưu.",
      )}
      onClose={onClose}
      footer={
        <button type="button" className="expense-secondary" onClick={onClose}>
          {t("Đóng")}
        </button>
      }
    >
      <form
        className="kept-notes-form"
        onSubmit={(event) => {
          event.preventDefault();
          add();
        }}
      >
        <label htmlFor={id}>{t("Viết một câu cho mình")}</label>
        <textarea
          id={id}
          ref={field}
          rows={2}
          maxLength={OWN_NOTE_LENGTH}
          value={draft}
          disabled={full}
          aria-describedby={`${id}-hint`}
          placeholder={t("Ví dụ: Để dành cho chuyến đi với mẹ.")}
          onChange={(event) => onDraft(event.target.value)}
        />
        <small id={`${id}-hint`}>
          {full
            ? t("Đã đủ {0} câu. Bỏ bớt một câu để viết thêm.", {
                0: OWN_NOTE_LIMIT,
              })
            : t("Tối đa {0} ký tự.", { 0: OWN_NOTE_LENGTH })}
        </small>
        <button className="expense-primary" disabled={!text || full}>
          <Plus size={18} aria-hidden="true" />
          {t("Thêm câu")}
        </button>
      </form>
      <div role="status">
        {before && (
          <p className="kept-notes-undo">
            {t("Đã bỏ câu.")}{" "}
            <button
              ref={undo}
              type="button"
              className="expense-secondary"
              onClick={() => {
                onChange(before);
                setBefore(null);
                field.current?.focus();
              }}
            >
              {t("Hoàn tác")}
            </button>
          </p>
        )}
      </div>
      {kept.own.length > 0 && (
        <section className="kept-notes">
          <h3>{t("Bạn viết")}</h3>
          <ul>
            {kept.own.map(({ id, text }) =>
              row({ id, vi: text, en: text }, true),
            )}
          </ul>
        </section>
      )}
      <section className="kept-notes">
        <h3>{t("Bạn lưu")}</h3>
        {saved.length ? (
          <ul>{saved.map((note) => row(note, false))}</ul>
        ) : (
          <p>{t("Chưa có câu nào. Bấm Lưu dưới lời nhắn bạn thích.")}</p>
        )}
      </section>
    </Modal>
  );
}

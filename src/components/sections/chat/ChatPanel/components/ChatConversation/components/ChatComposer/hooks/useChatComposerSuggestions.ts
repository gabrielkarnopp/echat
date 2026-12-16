"use client";

import { useMemo, useState, type KeyboardEvent, type RefObject } from "react";
import { CHAT_GROUP_DEFAULT, CHAT_PROTOCOLS, CHAT_USER } from "../../../../../configs/configChatPanel";
import { getInitials } from "../../../utils/getInitials";

export type SuggestionKind = "mention" | "protocol";

export interface ComposerSuggestion {
  id: string;
  kind: SuggestionKind;
  /** Texto principal da opção. */
  label: string;
  /** Texto inserido no campo (sem o gatilho). */
  insert: string;
  initials?: string;
}

const TRIGGER = /(^|\s)([@#])([^\s@#]{0,30})$/;

const PEOPLE: ComposerSuggestion[] = CHAT_GROUP_DEFAULT.members
  .filter((m) => m.name !== CHAT_USER.name)
  .map((m) => ({ id: m.name, kind: "mention", label: m.name, insert: m.name, initials: getInitials(m.name) }));

const PROTOCOLS: ComposerSuggestion[] = CHAT_PROTOCOLS.map((p) => ({ id: p.id, kind: "protocol", label: `${p.id} - ${p.title}`, insert: p.id }));

function normalize(value: string) {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// Sugestões ao digitar "@" (pessoas) ou "#" (protocolos) no campo de texto.
export function useChatComposerSuggestions(draft: string, onDraft: (value: string) => void, inputRef: RefObject<HTMLTextAreaElement | null>) {
  const [caret, setCaret] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  // Posição do gatilho dispensado com Esc: só reabre ao digitar outro gatilho.
  const [dismissedAt, setDismissedAt] = useState<number | null>(null);

  const trigger = useMemo(() => {
    const before = draft.slice(0, caret);
    const match = TRIGGER.exec(before);
    if (!match) return null;
    const start = match.index + match[1].length;
    return { start, kind: (match[2] === "@" ? "mention" : "protocol") as SuggestionKind, query: match[3] };
  }, [draft, caret]);

  const open = trigger !== null && trigger.start !== dismissedAt;

  const items = useMemo(() => {
    if (!trigger) return [];
    const source = trigger.kind === "mention" ? PEOPLE : PROTOCOLS;
    const q = normalize(trigger.query);
    if (!q) return source;
    return source.filter((item) => normalize(item.label).split(/\s+/).some((word) => word.startsWith(q)) || (trigger.kind === "protocol" && item.insert.includes(q)));
  }, [trigger]);

  function syncCaret(el: HTMLTextAreaElement) {
    setCaret(el.selectionStart ?? el.value.length);
  }

  function handleChange(el: HTMLTextAreaElement) {
    onDraft(el.value);
    syncCaret(el);
    setActiveIndex(0);
    setDismissedAt(null);
  }

  function select(item: ComposerSuggestion) {
    if (!trigger) return;
    const symbol = item.kind === "mention" ? "@" : "#";
    const insertion = `${symbol}${item.insert} `;
    const next = draft.slice(0, trigger.start) + insertion + draft.slice(caret);
    const position = trigger.start + insertion.length;
    onDraft(next);
    setCaret(position);
    setActiveIndex(0);
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(position, position);
    });
  }

  // Insere o gatilho ("@" ou "#") na posição do cursor, abrindo a lista (botões da barra de ferramentas).
  function insertTrigger(symbol: "@" | "#") {
    const el = inputRef.current;
    const pos = el?.selectionStart ?? draft.length;
    const needsSpace = pos > 0 && !/\s/.test(draft[pos - 1]);
    const insertion = (needsSpace ? " " : "") + symbol;
    const next = draft.slice(0, pos) + insertion + draft.slice(el?.selectionEnd ?? pos);
    const position = pos + insertion.length;
    onDraft(next);
    setCaret(position);
    setActiveIndex(0);
    setDismissedAt(null);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(position, position);
    });
  }

  // Retorna true quando a tecla foi tratada pela lista (e não deve enviar/inserir quebra de linha).
  function handleKeyDown(event: KeyboardEvent): boolean {
    if (!open) return false;
    if (event.key === "Escape") {
      event.preventDefault();
      setDismissedAt(trigger?.start ?? null);
      return true;
    }
    if (items.length === 0) return false;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((i) => (i + step + items.length) % items.length);
      return true;
    }
    if ((event.key === "Enter" && !event.shiftKey) || event.key === "Tab") {
      event.preventDefault();
      select(items[Math.min(activeIndex, items.length - 1)]);
      return true;
    }
    return false;
  }

  return {
    open,
    kind: trigger?.kind ?? "mention",
    items,
    activeIndex: Math.min(activeIndex, Math.max(items.length - 1, 0)),
    handlers: { handleChange, syncCaret, select, insertTrigger, handleKeyDown, setActiveIndex },
  };
}

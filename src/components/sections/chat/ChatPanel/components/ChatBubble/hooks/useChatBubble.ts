"use client";

import { useState, type FocusEvent, type KeyboardEvent, type MouseEvent } from "react";
import { getAdjacentIndex } from "../utils/getAdjacentBubble";
import { isTouchTap } from "../utils/isTouchTap";

// Em toque (celular ou notebook touch) a barra de ações abre ao tocar no balão e fecha ao tocar de novo, tocar fora ou apertar Esc.
// ↑/↓ movem o foco entre as mensagens; Home/End vão à primeira/última.
export function useChatBubble() {
  const [actionsOpen, setActionsOpen] = useState(false);

  return {
    actionsOpen,
    handlers: {
      handleClick: (event: MouseEvent<HTMLElement>) => {
        const hoverNone = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(hover: none)").matches;
        const pointerType = (event.nativeEvent as PointerEvent).pointerType;
        if (!isTouchTap(pointerType, hoverNone)) return;
        // Toques dentro da própria barra (reagir, responder...) não a fecham.
        if ((event.target as HTMLElement).closest(".message-actions")) return;
        setActionsOpen((open) => !open);
      },
      handleBlur: (event: FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActionsOpen(false);
      },
      handleKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        if (event.key === "Escape") {
          setActionsOpen(false);
          return;
        }
        // Só navega quando o foco está no próprio balão (não nos botões da barra).
        if (event.target !== event.currentTarget) return;
        const list = event.currentTarget.closest<HTMLElement>("[data-chat-messages]");
        if (!list) return;
        const bubbles = Array.from(list.querySelectorAll<HTMLElement>("[data-chat-bubble]"));
        const next = getAdjacentIndex(event.key, bubbles.indexOf(event.currentTarget), bubbles.length);
        if (next === null) return;
        event.preventDefault();
        bubbles[next]?.focus();
      },
    },
  };
}

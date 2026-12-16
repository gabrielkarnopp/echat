"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

// Painéis laterais podem se alternar (um desmonta e outro monta): o foco só volta ao botão de origem quando o último fecha.
let openPanels = 0;
let opener: HTMLElement | null = null;

function isUsable(element: Element | null): element is HTMLElement {
  return element instanceof HTMLElement && element !== document.body && element.isConnected && !element.closest("[role=menu]");
}

function restoreFocus() {
  const candidates = [opener, document.querySelector("[data-chat-menu-trigger]"), document.querySelector("[data-chat-composer-input]")];
  for (const candidate of candidates) {
    if (!isUsable(candidate)) continue;
    candidate.focus();
    if (document.activeElement === candidate) return;
  }
}

// Foco do painel lateral: entra no painel ao abrir, Esc fecha e, ao fechar, volta ao botão que o abriu.
export function useChatSidePanel({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLElement | null>(null);
  // Capturado na montagem, antes de qualquer filho (ex.: campo com autoFocus) tomar o foco.
  const [origin] = useState<Element | null>(() => (typeof document === "undefined" ? null : document.activeElement));

  useEffect(() => {
    if (openPanels === 0) opener = origin instanceof HTMLElement ? origin : null;
    openPanels += 1;
    const node = ref.current;
    if (node && !node.contains(document.activeElement)) node.focus({ preventScroll: true });
    return () => {
      openPanels -= 1;
      setTimeout(() => {
        if (openPanels > 0) return;
        restoreFocus();
        opener = null;
      }, 0);
    };
  }, [origin]);

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    // Esc no campo de mensagem ou numa lista de sugestões pertence ao compositor.
    if ((event.target as HTMLElement).closest("textarea, [role=listbox]")) return;
    event.stopPropagation();
    onClose();
  }

  return { ref, handlers: { handleKeyDown } };
}

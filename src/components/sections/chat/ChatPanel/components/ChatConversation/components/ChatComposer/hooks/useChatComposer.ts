"use client";

import { useRef, useState, type ChangeEvent, type PointerEvent } from "react";

const MIN_HEIGHT = 76;
const MAX_HEIGHT = 320;

// Altura do campo de texto, ajustável arrastando a alça (para cima aumenta, para baixo diminui).
export function useChatComposer({ onAttach }: { onAttach?: (fileNames: string[]) => void } = {}) {
  const [height, setHeight] = useState<number | null>(null);
  const areaRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ startY: number; startHeight: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [emojiAnchor, setEmojiAnchor] = useState<HTMLElement | null>(null);

  function handleResizeStart(event: PointerEvent<HTMLElement>) {
    const startHeight = areaRef.current?.getBoundingClientRect().height ?? MIN_HEIGHT;
    dragRef.current = { startY: event.clientY, startHeight };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handleResizeMove(event: PointerEvent<HTMLElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    setHeight(Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, drag.startHeight + (drag.startY - event.clientY))));
  }

  function handleResizeEnd(event: PointerEvent<HTMLElement>) {
    dragRef.current = null;
    event.currentTarget.releasePointerCapture(event.pointerId);
  }

  function handleAttachClick() {
    fileInputRef.current?.click();
  }

  function handleFilesChosen(event: ChangeEvent<HTMLInputElement>) {
    const names = Array.from(event.target.files ?? []).map((file) => file.name);
    // Limpa o valor para permitir escolher o mesmo arquivo de novo.
    event.target.value = "";
    if (names.length > 0) onAttach?.(names);
  }

  return {
    height,
    areaRef,
    minHeight: MIN_HEIGHT,
    fileInputRef,
    emojiAnchor,
    handlers: {
      handleResizeStart,
      handleResizeMove,
      handleResizeEnd,
      handleAttachClick,
      handleFilesChosen,
      handleOpenEmoji: (event: { currentTarget: HTMLElement }) => setEmojiAnchor(event.currentTarget),
      handleCloseEmoji: () => setEmojiAnchor(null),
    },
  };
}

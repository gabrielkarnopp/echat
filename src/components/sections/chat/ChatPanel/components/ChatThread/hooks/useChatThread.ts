"use client";

import { useRef, useState } from "react";
import { buildThreadItems } from "../utils/buildThreadItems";
import type { ChatThreadProps } from "../ChatThread.types";

type UseChatThreadParams = Pick<ChatThreadProps, "contact" | "parent" | "replies" | "onSend">;

export function useChatThread({ contact, parent, replies, onSend }: UseChatThreadParams) {
  const [draft, setDraft] = useState("");
  const [alsoSendToChannel, setAlsoSendToChannel] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const items = buildThreadItems(contact, [parent, ...replies]);

  function handleSend() {
    const text = draft.trim();
    if (!text) return;
    onSend(text, alsoSendToChannel);
    setDraft("");
    setAlsoSendToChannel(false);
  }

  function handleToggleAlsoSend() {
    setAlsoSendToChannel((value) => !value);
  }

  return { items, draft, alsoSendToChannel, inputRef, handlers: { handleDraft: setDraft, handleSend, handleToggleAlsoSend, handleNoop: () => {} } };
}

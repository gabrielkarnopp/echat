"use client";

import { useMemo, useState } from "react";
import type { ChatPinnedMessage } from "../../../ChatPanel.types";

export function useChatPinned(messages: ChatPinnedMessage[]) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return messages.filter((m) => !term || `${m.contact.name} ${m.contact.preview}`.toLowerCase().includes(term));
  }, [messages, query]);

  return { query, selectedId, messages: filtered, handlers: { handleQuery: setQuery, handleSelect: setSelectedId } };
}

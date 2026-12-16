"use client";

import { useMemo, useState } from "react";
import { CHAT_TOPIC_MESSAGES } from "../../../configs/configChatMock";
import type { ChatFileType, ChatMessage, ChatTopic } from "../../../ChatPanel.types";

export const CHAT_TOPIC_TYPES: ChatFileType[] = ["all", "images", "documents", "videos"];

export function useChatTopics(topics: ChatTopic[]) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<ChatFileType>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [messagesByTopic, setMessagesByTopic] = useState<Record<string, ChatMessage[]>>(CHAT_TOPIC_MESSAGES);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return topics.filter((topic) => !term || `${topic.contact.name} ${topic.contact.preview}`.toLowerCase().includes(term));
  }, [topics, query]);

  const selected = topics.find((topic) => topic.id === selectedId) ?? null;
  const messages = selected ? (messagesByTopic[selected.id] ?? []) : [];

  function handleSelect(id: string) {
    setSelectedId(id);
    setDraft("");
  }

  function handleBack() {
    setSelectedId(null);
    setDraft("");
  }

  function handleSend() {
    const text = draft.trim();
    if (!text || !selected) return;
    const message: ChatMessage = { id: crypto.randomUUID(), author: "me", text, sentAt: Date.now() };
    setMessagesByTopic((prev) => ({ ...prev, [selected.id]: [...(prev[selected.id] ?? []), message] }));
    setDraft("");
  }

  return {
    query,
    type,
    selectedId,
    selected,
    messages,
    draft,
    topics: filtered,
    handlers: { handleQuery: setQuery, handleType: setType, handleSelect, handleBack, handleDraft: setDraft, handleSend },
  };
}

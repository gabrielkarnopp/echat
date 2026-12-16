"use client";

import { useState } from "react";
import type { ChatFileType } from "../../../ChatPanel.types";

export const CHAT_FILE_TYPES: ChatFileType[] = ["all", "images", "documents", "videos"];

export function useChatFiles() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<ChatFileType>("all");

  // Ainda não há arquivos mockados: a lista sempre cai no estado vazio.
  return { query, type, files: [] as never[], handlers: { handleQuery: setQuery, handleType: setType } };
}

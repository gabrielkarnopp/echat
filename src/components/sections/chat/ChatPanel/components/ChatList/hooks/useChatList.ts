"use client";

import { useEffect, useState, type MouseEvent } from "react";
import type { ChatListDensity, ChatListing } from "../../../ChatPanel.types";

const NEW_CONVERSATION_SHORTCUT = "Alt+N";

export type ChatListSection = "pinned" | "direct" | "channels";

export function useChatList({ newConversationLabel, onNewConversation }: { newConversationLabel: string; onNewConversation: () => void }) {
  const [collapsed, setCollapsed] = useState<ChatListSection[]>([]);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  // Padrões do Figma "Menu de opções": Espaçoso + Canais e grupos no topo.
  const [density, setDensity] = useState<ChatListDensity>("spacious");
  const [listing, setListing] = useState<ChatListing>("channelsFirst");

  // Atalho global (Alt+N) para abrir "Nova conversa" sem tirar a mão do teclado.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.altKey && !event.ctrlKey && !event.metaKey && event.code === "KeyN") {
        event.preventDefault();
        onNewConversation();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onNewConversation]);

  function handleToggleSection(section: ChatListSection) {
    setCollapsed((prev) => (prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section]));
  }

  return {
    newConversationTitle: `${newConversationLabel} (${NEW_CONVERSATION_SHORTCUT})`,
    collapsed,
    menuAnchor,
    density,
    listing,
    handlers: {
      handleDensity: (value: ChatListDensity) => {
        setDensity(value);
        setMenuAnchor(null);
      },
      handleListing: (value: ChatListing) => {
        setListing(value);
        setMenuAnchor(null);
      },
      handleToggleSection,
      handleOpenMenu: (event: MouseEvent<HTMLElement>) => setMenuAnchor(event.currentTarget),
      handleCloseMenu: () => setMenuAnchor(null),
    },
  };
}

"use client";

import { useState } from "react";

export type ChatListMenuGroup = "density" | "listing";

export function useChatListMenu() {
  // Sanfona: só um grupo aberto por vez (Densidade começa aberto, como no Figma).
  const [openGroup, setOpenGroup] = useState<ChatListMenuGroup | null>("density");

  function handleToggleGroup(group: ChatListMenuGroup) {
    setOpenGroup((prev) => (prev === group ? null : group));
  }

  return {
    openGroup,
    handlers: {
      handleToggleGroup,
    },
  };
}

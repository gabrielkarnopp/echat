"use client";

import { useState, type MouseEvent } from "react";
import type { ChatMenuAction } from "../../../ChatPanel.types";

interface UseChatSidePanelHeaderParams {
  onSwitchPanel: (action: ChatMenuAction) => void;
}

export function useChatSidePanelHeader({ onSwitchPanel }: UseChatSidePanelHeaderParams) {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  function handleOpenMenu(event: MouseEvent<HTMLElement>) {
    setMenuAnchor(event.currentTarget);
  }

  function handleCloseMenu() {
    setMenuAnchor(null);
  }

  function handleMenuAction(action: ChatMenuAction) {
    setMenuAnchor(null);
    onSwitchPanel(action);
  }

  return { menuAnchor, handlers: { handleOpenMenu, handleCloseMenu, handleMenuAction } };
}

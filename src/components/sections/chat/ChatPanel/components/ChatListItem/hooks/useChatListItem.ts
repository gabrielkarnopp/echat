"use client";

import { useState, type MouseEvent } from "react";

export function useChatListItem() {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  return {
    menuAnchor,
    handlers: {
      handleOpenMenu: (event: MouseEvent<HTMLElement>) => {
        event.stopPropagation();
        setMenuAnchor(event.currentTarget);
      },
      handleCloseMenu: () => setMenuAnchor(null),
    },
  };
}

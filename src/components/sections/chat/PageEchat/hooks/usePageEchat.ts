"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useChatPanel } from "../../ChatPanel/hooks/useChatPanel";
import type { EchatApp, EchatAppId } from "../PageEchat.types";

export function usePageEchat() {
  const t = useTranslations("chat");
  const [activeApp, setActiveApp] = useState<EchatAppId>("echat");
  // Arquivadas e Favoritos reaproveitam a tela do eChat, trocando só as conversas listadas.
  const view = activeApp === "arquivadas" ? "archived" : activeApp === "favoritos" ? "favorites" : "all";
  const { labels, layout, list, conversation, handlers, feedback } = useChatPanel({ standalone: true, view });

  const apps: EchatApp[] = [
    { id: "echat", label: t("apps.echat") },
    { id: "elleven", label: t("apps.elleven"), badge: list.unreadTotal },
    { id: "explorar", label: t("apps.explorar") },
  ];
  // Grupo fixo na base do trilho (Figma 285:3646). Badge de arquivadas é mock (3), como no Figma.
  const footerApps: EchatApp[] = [
    { id: "arquivadas", label: t("apps.arquivadas"), badge: 3 },
    { id: "favoritos", label: t("apps.favoritos") },
  ];

  return {
    labels,
    newChatOpen: layout.newChatOpen,
    feedback,
    list,
    conversation,
    apps,
    footerApps,
    activeApp,
    user: { name: t("userName"), status: t("userStatus"), initials: "DN", color: "#E9786B" },
    handlers: { ...handlers, handleSelectApp: setActiveApp },
  };
}

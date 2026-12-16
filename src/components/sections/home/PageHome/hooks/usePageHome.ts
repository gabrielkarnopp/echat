"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { HomeTabId, StatusLabels, StatusWidgetData } from "../PageHome.types";
import { DISCONNECT_REASONS, PERFORMANCE_ROWS, STATUS_VALUES, TIMELINE_DAYS } from "../configs/configPageHome";

export function usePageHome() {
  const t = useTranslations("home");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<HomeTabId>("widgets");

  const statusLabels: StatusLabels = { late: t("status.late"), today: t("status.today"), onTime: t("status.onTime") };

  const statusWidgets: Record<keyof typeof STATUS_VALUES, StatusWidgetData> = {
    myActivities: { id: "myActivities", title: t("widgets.myActivities"), ...STATUS_VALUES.myActivities },
    receivedDemands: { id: "receivedDemands", title: t("widgets.receivedDemands"), ...STATUS_VALUES.receivedDemands },
    myProtocols: { id: "myProtocols", title: t("widgets.myProtocols"), ...STATUS_VALUES.myProtocols },
    createdDemands: { id: "createdDemands", title: t("widgets.createdDemands"), ...STATUS_VALUES.createdDemands },
  };

  function handleToggleChat() {
    setIsChatOpen((v) => !v);
  }

  function handleCloseChat() {
    setIsChatOpen(false);
  }

  function handleOpenEchatTab() {
    setIsChatOpen(false);
    setActiveTab("echat");
  }

  return {
    header: {
      logo: t("logo"),
      logoClient: t("logoClient"),
      workspace: t("workspace"),
      welcome: t("welcome"),
      userName: t("userName"),
      openChat: t("openChat"),
      tabs: [
        { id: "widgets" as const, label: t("tabs.widgets") },
        { id: "activities" as const, label: t("tabs.activities") },
        { id: "echat" as const, label: t("tabs.echat") },
        { id: "agenda" as const, label: t("tabs.agenda") },
        { id: "email" as const, label: t("tabs.email") },
      ],
    },
    timeline: { title: t("timeline.title"), days: TIMELINE_DAYS },
    statusLabels,
    statusWidgets,
    performance: {
      title: t("performance.title"),
      period: t("performance.period"),
      updated: t("performance.updated"),
      updatedAt: t("performance.updatedAt"),
      rows: PERFORMANCE_ROWS.map((r) => ({ id: r.id, label: t(`performance.${r.labelKey}`), value: r.value, duration: r.duration, color: r.color })),
    },
    disconnect: { title: t("disconnect.title"), reasons: DISCONNECT_REASONS },
    isChatOpen,
    isMobileOpen,
    mobilePreview: t("mobilePreview"),
    handleOpenMobile: () => setIsMobileOpen(true),
    handleCloseMobile: () => setIsMobileOpen(false),
    activeTab,
    handleTabChange: setActiveTab,
    handleOpenEchatTab,
    handleToggleChat,
    handleCloseChat,
  };
}

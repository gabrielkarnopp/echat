"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useChatPanel } from "../../ChatPanel/hooks/useChatPanel";
import type { EchatMobileTab } from "../../PageEchat/components/PageEchatMobile/PageEchatMobile.types";
import { MOBILE_FRAME, MOBILE_VIEWPORT_MARGIN } from "../configs/configModalEchatMobile";

export function useModalEchatMobile() {
  const t = useTranslations("chat");
  const [tab, setTab] = useState<EchatMobileTab>("all");
  // A tela do celular é o "container" do modal de nova conversa e do aviso, para eles ficarem dentro dela.
  const [screen, setScreen] = useState<HTMLElement | null>(null);
  const [scale, setScale] = useState(1);
  const { labels, layout, list, conversation, handlers, feedback } = useChatPanel({ standalone: true, view: tab });

  // O aparelho mantém o tamanho real e só encolhe quando a janela é menor que ele.
  useEffect(() => {
    const update = () => {
      const byHeight = (window.innerHeight - MOBILE_VIEWPORT_MARGIN * 2) / MOBILE_FRAME.height;
      const byWidth = (window.innerWidth - MOBILE_VIEWPORT_MARGIN * 2) / MOBILE_FRAME.width;
      setScale(Math.max(0.4, Math.min(1, byHeight, byWidth)));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return {
    labels,
    scale,
    screen,
    tab,
    newChatOpen: layout.newChatOpen,
    list,
    conversation,
    handlers,
    feedback,
    text: {
      title: t("mobile.frame"),
      close: t("close"),
      tabs: [
        { id: "all" as const, label: t("mobile.tabs.all") },
        { id: "favorites" as const, label: t("mobile.tabs.favorites") },
        { id: "archived" as const, label: t("mobile.tabs.archived") },
      ],
    },
    handleTab: setTab,
    handleScreen: setScreen,
  };
}

"use client";

import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Tooltip from "@mui/material/Tooltip";
import PageEchat from "@/components/sections/chat/PageEchat/PageEchat";
import ModalEchatMobile from "@/components/sections/chat/ModalEchatMobile/ModalEchatMobile";
import ChatPanel from "@/components/sections/chat/ChatPanel/ChatPanel";
import Icon from "@/components/primitives/Icon/Icon";
import SectionHeader from "./components/SectionHeader/SectionHeader";
import WidgetDisconnect from "./components/WidgetDisconnect/WidgetDisconnect";
import WidgetPerformance from "./components/WidgetPerformance/WidgetPerformance";
import WidgetStatus from "./components/WidgetStatus/WidgetStatus";
import WidgetTimeline from "./components/WidgetTimeline/WidgetTimeline";
import { usePageHome } from "./hooks/usePageHome";

export default function PageHome() {
  const { header, timeline, statusLabels, statusWidgets, performance, disconnect, isChatOpen, isMobileOpen, mobilePreview, handleOpenMobile, handleCloseMobile, activeTab, handleTabChange, handleOpenEchatTab, handleToggleChat, handleCloseChat } =
    usePageHome();

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#F5F5F5", display: "flex" }}>
      {/* Barra lateral */}
      <Box component="nav" sx={{ width: 40, flexShrink: 0, bgcolor: "#FFFFFF", display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", position: "relative", zIndex: 1 }}>
        <Box sx={{ width: 40, height: 40, bgcolor: "#13283C", color: "#9CB1C8", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="menu" size={20} />
        </Box>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/avatar.png" alt="" width={28} height={28} style={{ borderRadius: "50%", marginTop: 4 }} />
        {/* Favoritos do sistema: a estrela abre a prévia do eChat no celular. */}
        <Tooltip title={mobilePreview} placement="right">
          <ButtonBase aria-label={mobilePreview} aria-haspopup="dialog" onClick={handleOpenMobile} sx={{ width: 32, height: 32, borderRadius: "4px", "&:hover": { bgcolor: "#F3F6F8" }, "&.Mui-focusVisible": { outline: "2px solid #306FEF" } }}>
            <Icon name="star" size={16} color="#9CB1C8" />
          </ButtonBase>
        </Tooltip>
      </Box>

      <Box component="main" sx={{ flex: 1, minWidth: 0 }}>
        <SectionHeader {...header} activeTab={activeTab} onTabChange={handleTabChange} isChatOpen={isChatOpen} onToggleChat={handleToggleChat} />

        {activeTab === "echat" ? (
          <PageEchat />
        ) : (
        <Box
          sx={{
            position: "relative",
            mt: "-53px",
            px: "41px",
            pb: "24px",
            display: "grid",
            gap: "16px",
            alignItems: "start",
            gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))", xl: "304px repeat(3, minmax(0, 1fr))" },
          }}
        >
          <WidgetTimeline title={timeline.title} days={timeline.days} />

          <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <WidgetStatus data={statusWidgets.myActivities} labels={statusLabels} />
            <WidgetStatus data={statusWidgets.myProtocols} labels={statusLabels} />
            <WidgetDisconnect title={disconnect.title} reasons={disconnect.reasons} />
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <WidgetStatus data={statusWidgets.receivedDemands} labels={statusLabels} />
            <WidgetStatus data={statusWidgets.createdDemands} labels={statusLabels} />
          </Box>

          <WidgetPerformance {...performance} />
        </Box>
        )}
      </Box>

      <ModalEchatMobile open={isMobileOpen} onClose={handleCloseMobile} />
      <ChatPanel open={isChatOpen} onClose={handleCloseChat} onOpenInNew={handleOpenEchatTab} />
    </Box>
  );
}

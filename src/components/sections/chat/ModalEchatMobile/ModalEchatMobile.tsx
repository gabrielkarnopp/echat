"use client";

import Box from "@mui/material/Box";
import Dialog from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import Icon from "@/components/primitives/Icon/Icon";
import ChatNotice from "../ChatPanel/components/ChatNotice/ChatNotice";
import ModalNewChat from "../ChatPanel/components/ModalNewChat/ModalNewChat";
import PageEchatMobile from "../PageEchat/components/PageEchatMobile/PageEchatMobile";
import { MOBILE_BEZEL, MOBILE_FRAME, MOBILE_SCREEN } from "./configs/configModalEchatMobile";
import { useModalEchatMobile } from "./hooks/useModalEchatMobile";
import type { ModalEchatMobileProps } from "./ModalEchatMobile.types";

// Prévia do eChat no celular: aparelho em tamanho real (390x844) sobre a página, aberto pela estrela da barra lateral do sistema.
export default function ModalEchatMobile({ open, onClose }: ModalEchatMobileProps) {
  const { labels, scale, screen, tab, newChatOpen, list, conversation, handlers, feedback, text, handleTab, handleScreen } = useModalEchatMobile();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      aria-label={text.title}
      slotProps={{
        backdrop: { sx: { backgroundColor: "rgba(19, 40, 60, 0.6)" } },
        paper: { sx: { m: 0, maxWidth: "none", maxHeight: "none", overflow: "visible", bgcolor: "transparent", boxShadow: "none" } },
      }}
    >
      <IconButton aria-label={text.close} onClick={onClose} sx={{ position: "fixed", top: 8, right: 8, width: 40, height: 40, color: "#FFFFFF", bgcolor: "rgba(19, 40, 60, 0.6)", "&:hover": { bgcolor: "rgba(19, 40, 60, 0.85)" } }}>
        <Icon name="close" size={24} />
      </IconButton>
      {/* Caixa com o tamanho já reduzido: o aparelho interno escala a partir do canto. */}
      <Box sx={{ width: MOBILE_FRAME.width * scale, height: MOBILE_FRAME.height * scale }}>
        <Box sx={{ width: MOBILE_FRAME.width, height: MOBILE_FRAME.height, boxSizing: "border-box", p: `${MOBILE_BEZEL}px`, bgcolor: "#0B1824", borderRadius: "56px", boxShadow: "0 16px 48px rgba(0, 0, 0, 0.45)", transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <Box
            ref={handleScreen}
            sx={{
              position: "relative",
              width: MOBILE_SCREEN.width,
              height: MOBILE_SCREEN.height,
              borderRadius: "44px",
              overflow: "hidden",
              bgcolor: "#FFFFFF",
              // Cria o contêiner para elementos fixos (modal e aviso) ficarem dentro da tela.
              transform: "translateZ(0)",
            }}
          >
            <PageEchatMobile labels={labels} frameLabel={text.title} tabs={text.tabs} tab={tab} onTab={handleTab} list={list} conversation={conversation} handlers={handlers} />
            <Box aria-hidden sx={{ position: "absolute", top: 10, left: "50%", width: 112, height: 30, ml: "-56px", borderRadius: "16px", bgcolor: "#0B1824", zIndex: 5, pointerEvents: "none" }} />
            <ModalNewChat open={newChatOpen} container={screen} compact onClose={handlers.handleCloseNewChat} onCreate={handlers.handleCreateConversation} />
            <ChatNotice open={feedback.open} message={feedback.message} undoLabel={feedback.undoLabel} onUndo={feedback.onUndo} onClose={feedback.onClose} offsetBottom={56} />
          </Box>
        </Box>
      </Box>
    </Dialog>
  );
}

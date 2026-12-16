import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Icon from "@/components/primitives/Icon/Icon";
import ChatConversationMenu from "../ChatConversation/components/ChatConversationMenu/ChatConversationMenu";
import { useChatSidePanelHeader } from "./hooks/useChatSidePanelHeader";
import type { ChatLabels, ChatMenuAction } from "../../ChatPanel.types";

interface ChatSidePanelHeaderProps {
  labels: ChatLabels;
  title: string;
  closeLabel: string;
  onClose: () => void;
  onSwitchPanel?: (action: ChatMenuAction) => void;
  /** Oculta o botão "alterar painel" (painéis sem troca, como Detalhes do grupo). */
  showSwitch?: boolean;
}

export default function ChatSidePanelHeader({ labels, title, closeLabel, onClose, onSwitchPanel, showSwitch = true }: ChatSidePanelHeaderProps) {
  const { menuAnchor, handlers } = useChatSidePanelHeader({ onSwitchPanel: onSwitchPanel ?? (() => {}) });
  return (
    <Box sx={{ height: 67, boxSizing: "border-box", flexShrink: 0, display: "flex", alignItems: "center", gap: "12px", pl: "16px", pr: "8px", borderBottom: "1px solid #E9EFF2" }}>
      <Box component="h2" sx={{ flex: 1, m: 0, minWidth: 0, fontSize: 16, fontWeight: 500, lineHeight: "24px", letterSpacing: "0.15px", color: "#4A4A4A" }}>
        {title}
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: "4px", flexShrink: 0 }}>
        {showSwitch && (
        <ButtonBase
          aria-label={labels.changePanel}
          aria-haspopup="menu"
          aria-expanded={Boolean(menuAnchor)}
          onClick={handlers.handleOpenMenu}
          sx={{ width: 40, height: 40, borderRadius: "4px", color: "#6F8BA8" }}
        >
          <Icon name="verticalSplit" size={24} />
        </ButtonBase>
        )}
        <ButtonBase aria-label={closeLabel} onClick={onClose} sx={{ width: 40, height: 40, borderRadius: "4px", color: "#6F8BA8" }}>
          <Icon name="close" size={24} />
        </ButtonBase>
      </Box>
      {showSwitch && (
      <ChatConversationMenu
        labels={labels}
        title={labels.menu.title}
        anchorEl={menuAnchor}
        onClose={handlers.handleCloseMenu}
        onAction={handlers.handleMenuAction}
      />
      )}
    </Box>
  );
}

import Box from "@mui/material/Box";
import InputBase from "@mui/material/InputBase";
import Icon from "@/components/primitives/Icon/Icon";
import ChatListItem from "../ChatListItem/ChatListItem";
import ChatSearchIllustration from "../ChatSearch/components/ChatSearchIllustration/ChatSearchIllustration";
import ChatSidePanel from "../ChatSidePanel/ChatSidePanel";
import ChatSidePanelHeader from "../ChatSidePanelHeader/ChatSidePanelHeader";
import { useChatPinned } from "./hooks/useChatPinned";
import type { ChatLabels, ChatMenuAction, ChatPinnedMessage } from "../../ChatPanel.types";

interface ChatPinnedProps {
  labels: ChatLabels;
  messages: ChatPinnedMessage[];
  onSelectMessage: (messageId: string) => void;
  onClose: () => void;
  onSwitchPanel: (action: ChatMenuAction) => void;
}

export default function ChatPinned({ labels, messages, onSelectMessage, onClose, onSwitchPanel }: ChatPinnedProps) {
  const text = labels.pinnedPanel;
  const { query, selectedId, messages: items, handlers } = useChatPinned(messages);
  return (
    <ChatSidePanel label={text.title} onClose={onClose}>
      <ChatSidePanelHeader labels={labels} title={text.title} closeLabel={text.close} onClose={onClose} onSwitchPanel={onSwitchPanel} />

      <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: "16px", display: "flex", flexDirection: "column", gap: "24px" }}>
        <Box sx={{ height: 40, boxSizing: "border-box", flexShrink: 0, display: "flex", alignItems: "center", gap: "12px", px: "8px", py: "4px", border: "1px solid #E9EFF2", borderRadius: "4px", color: "#4A4A4A", "&:focus-within": { borderColor: "primary.main" } }}>
          <Icon name="search" size={24} />
          <InputBase
            value={query}
            onChange={(e) => handlers.handleQuery(e.target.value)}
            placeholder={text.placeholder}
            inputProps={{ "aria-label": text.placeholder }}
            sx={{ flex: 1, minWidth: 0, fontSize: 14, lineHeight: "20px", letterSpacing: "0.25px", "&.Mui-focused": { outline: "none" }, "& input::placeholder": { color: "#6B6B6B", opacity: 1 } }}
          />
        </Box>

        {items.length > 0 ? (
          <Box sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {items.map((m) => (
              <ChatListItem key={m.id} contact={m.contact} selected={selectedId === m.id} onSelect={() => {
                  handlers.handleSelect(m.id);
                  onSelectMessage(m.messageId);
                }} />
            ))}
          </Box>
        ) : (
          <Box sx={{ m: "auto", display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
            <ChatSearchIllustration />
            <Box component="p" sx={{ m: 0, fontSize: 16, lineHeight: "24px", color: "#000000", textAlign: "center" }}>
              {text.empty}
            </Box>
          </Box>
        )}
      </Box>
    </ChatSidePanel>
  );
}

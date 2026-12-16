import Box from "@mui/material/Box";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Avatar from "@/components/primitives/Avatar/Avatar";
import ChatComposer from "../ChatConversation/components/ChatComposer/ChatComposer";
import ChatSidePanel from "../ChatSidePanel/ChatSidePanel";
import ChatSidePanelHeader from "../ChatSidePanelHeader/ChatSidePanelHeader";
import { useChatThread } from "./hooks/useChatThread";
import type { ChatThreadProps } from "./ChatThread.types";

// Figma "Thread": coluna lateral com a mensagem original, as respostas e o campo de resposta.
export default function ChatThread({ labels, contact, parent, replies, onSend, onClose, onSwitchPanel }: ChatThreadProps) {
  const text = labels.threadPanel;
  const { items, draft, alsoSendToChannel, inputRef, handlers } = useChatThread({ contact, parent, replies, onSend });
  return (
    <ChatSidePanel label={text.title} onClose={onClose}>
      <ChatSidePanelHeader labels={labels} title={text.title} closeLabel={text.close} onClose={onClose} onSwitchPanel={onSwitchPanel} />

      <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: "16px", display: "flex", flexDirection: "column", gap: "16px" }}>
        {items.map((item) => (
          <Box key={item.id} sx={{ display: "flex", gap: "8px", p: "4px", alignItems: "flex-start" }}>
            <Avatar initials={item.initials} color={item.color} textColor={item.textColor} size={28} />
            <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", fontSize: 12, lineHeight: "16px", color: "#4A4A4A", whiteSpace: "nowrap" }}>
                <Box component="span" sx={{ fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</Box>
                <Box component="span">{item.time}</Box>
              </Box>
              <Box sx={{ p: "8px", bgcolor: "#F3F6F8", borderRadius: "0 4px 4px 4px", fontFamily: "Inter, var(--font-red-hat-display), sans-serif", fontSize: 14, lineHeight: "normal", color: "#4A4A4A", wordBreak: "break-word", whiteSpace: "pre-wrap" }}>
                {item.text}
              </Box>
            </Box>
          </Box>
        ))}
      </Box>

      <Box sx={{ flexShrink: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
        <FormControlLabel
          sx={{ m: 0, pl: "8px", gap: "8px", "& .MuiFormControlLabel-label": { fontSize: 14, lineHeight: "20px", letterSpacing: "0.25px", color: "#4A4A4A" } }}
          control={<Checkbox checked={alsoSendToChannel} onChange={handlers.handleToggleAlsoSend} sx={{ color: "#4A4A4A" }} />}
          label={text.alsoSendToChannel}
        />
        <Box sx={{ borderTop: "1px solid #E9EFF2", p: "8px" }}>
          <ChatComposer
            labels={labels}
            draft={draft}
            replyTo={null}
            inputRef={inputRef}
            onDraft={handlers.handleDraft}
            onSend={handlers.handleSend}
            onCancelReply={handlers.handleNoop}
          />
        </Box>
      </Box>
    </ChatSidePanel>
  );
}

import Box from "@mui/material/Box";
import InputBase from "@mui/material/InputBase";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Icon from "@/components/primitives/Icon/Icon";
import ChatConversation from "../ChatConversation/ChatConversation";
import ChatListItem from "../ChatListItem/ChatListItem";
import ChatSearchIllustration from "../ChatSearch/components/ChatSearchIllustration/ChatSearchIllustration";
import ChatSidePanel from "../ChatSidePanel/ChatSidePanel";
import ChatSidePanelHeader from "../ChatSidePanelHeader/ChatSidePanelHeader";
import { CHAT_TOPIC_TYPES, useChatTopics } from "./hooks/useChatTopics";
import type { ChatContact, ChatFileType, ChatLabels, ChatMenuAction, ChatTopic } from "../../ChatPanel.types";

interface ChatTopicsProps {
  labels: ChatLabels;
  topics: ChatTopic[];
  /** Tipo da conversa dona dos tópicos: em grupo/canal as mensagens mostram avatar e nome do autor. */
  kind: ChatContact["kind"];
  onClose: () => void;
  onSwitchPanel: (action: ChatMenuAction) => void;
}

export default function ChatTopics({ labels, topics, kind, onClose, onSwitchPanel }: ChatTopicsProps) {
  const text = labels.topicsPanel;
  const { query, type, selectedId, selected, messages, draft, topics: items, handlers } = useChatTopics(topics);
  return (
    <ChatSidePanel label={text.title} onClose={onClose}>
      <ChatSidePanelHeader labels={labels} title={text.title} closeLabel={text.close} onClose={onClose} onSwitchPanel={onSwitchPanel} />

      {selected ? (
        // A conversa do tópico abre na própria coluna, abaixo do cabeçalho.
        <ChatConversation
          labels={labels}
          contact={{ ...selected.contact, kind }}
          messages={messages}
          draft={draft}
          showBack
          showContactHeader={false}
          onBack={handlers.handleBack}
          onOpenProfile={() => {}}
          onOpenSearch={() => {}}
          onOpenFiles={() => {}}
          onOpenTopics={() => {}}
          onOpenPinned={() => {}}
          onDraft={handlers.handleDraft}
          onSend={handlers.handleSend}
        />
      ) : (
      <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: "16px", display: "flex", flexDirection: "column", gap: "24px" }}>
        <Box sx={{ display: "flex", gap: "8px", alignItems: "flex-start", flexShrink: 0 }}>
          <Box sx={{ width: 248, height: 40, boxSizing: "border-box", flexShrink: 0, display: "flex", alignItems: "center", gap: "12px", px: "8px", py: "4px", border: "1px solid #E9EFF2", borderRadius: "4px", color: "#4A4A4A", "&:focus-within": { borderColor: "primary.main" } }}>
            <Icon name="search" size={24} />
            <InputBase
              value={query}
              onChange={(e) => handlers.handleQuery(e.target.value)}
              placeholder={text.placeholder}
              inputProps={{ "aria-label": text.placeholder }}
              sx={{ flex: 1, minWidth: 0, fontSize: 14, lineHeight: "20px", letterSpacing: "0.25px", "&.Mui-focused": { outline: "none" }, "& input::placeholder": { color: "#6B6B6B", opacity: 1 } }}
            />
          </Box>
          <Select
            value={type}
            onChange={(e) => handlers.handleType(e.target.value as ChatFileType)}
            inputProps={{ "aria-label": labels.filesPanel.types[type] }}
            sx={{
              flex: 1,
              minWidth: 0,
              height: 40,
              fontSize: 14, lineHeight: "20px",
              letterSpacing: "0.25px",
              color: "#666666",
              "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E9EFF2" },
              "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#E9EFF2" },
              "&.Mui-focused": { outline: "none" },
              "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#304A64", borderWidth: 1 },
            }}
          >
            {CHAT_TOPIC_TYPES.map((item) => (
              <MenuItem key={item} value={item} sx={{ fontSize: 14 }}>
                {labels.filesPanel.types[item]}
              </MenuItem>
            ))}
          </Select>
        </Box>

        {items.length > 0 ? (
          <Box sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {items.map((topic) => (
              <ChatListItem
                key={topic.id}
                contact={topic.contact}
                selected={selectedId === topic.id}
                repliesLabel={text.replies.replace("{count}", String(topic.replies))}
                onSelect={() => handlers.handleSelect(topic.id)}
              />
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
      )}
    </ChatSidePanel>
  );
}

import { Fragment } from "react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import InputBase from "@mui/material/InputBase";
import Icon from "@/components/primitives/Icon/Icon";
import ChatSearchIllustration from "./components/ChatSearchIllustration/ChatSearchIllustration";
import ChatSidePanel from "../ChatSidePanel/ChatSidePanel";
import ChatSidePanelHeader from "../ChatSidePanelHeader/ChatSidePanelHeader";
import { formatMessageTime } from "../ChatConversation/utils/formatMessageTime";
import { getDayLabel } from "../ChatConversation/utils/getDayLabel";
import type { ChatLabels, ChatMenuAction, ChatMessage } from "../../ChatPanel.types";

interface ChatSearchProps {
  labels: ChatLabels;
  query: string;
  results: ChatMessage[];
  /** Quem escreveu cada resultado: o usuário nas mensagens enviadas; nas recebidas, o autor em grupo ou o contato. */
  userName: string;
  contactName: string;
  onQuery: (value: string) => void;
  onSelectResult: (messageId: string) => void;
  onClose: () => void;
  onSwitchPanel: (action: ChatMenuAction) => void;
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Destaca o termo buscado dentro do texto do resultado.
function highlight(text: string, term: string) {
  const needle = term.trim();
  if (!needle) return text;
  return text.split(new RegExp(`(${escapeRegExp(needle)})`, "i")).map((part, i) =>
    i % 2 === 1 ? (
      <Box key={i} component="mark" sx={{ bgcolor: "#FFF3CD", color: "inherit", fontWeight: 700, borderRadius: "2px" }}>
        {part}
      </Box>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

export default function ChatSearch({ labels, query, results, userName, contactName, onQuery, onSelectResult, onClose, onSwitchPanel }: ChatSearchProps) {
  const text = labels.searchPanel;
  return (
    <ChatSidePanel label={text.title} onClose={onClose}>
      <ChatSidePanelHeader labels={labels} title={text.title} closeLabel={text.close} onClose={onClose} onSwitchPanel={onSwitchPanel} />

      <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: "16px", display: "flex", flexDirection: "column", gap: "16px" }}>
        <Box sx={{ height: 40, flexShrink: 0, display: "flex", alignItems: "center", gap: "12px", px: "8px", py: "4px", border: "1px solid #E9EFF2", borderRadius: "4px", color: "#4A4A4A", "&:focus-within": { borderColor: "primary.main" } }}>
          <Icon name="search" size={24} />
          <InputBase
            autoFocus
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={text.placeholder}
            inputProps={{ "aria-label": text.placeholder }}
            sx={{ flex: 1, fontSize: 14, lineHeight: "20px", letterSpacing: "0.25px", "&.Mui-focused": { outline: "none" }, "& input::placeholder": { color: "#6B6B6B", opacity: 1 } }}
          />
        </Box>

        {results.length > 0 ? (
          <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "16px" }}>
            {results.map((m) => (
              <li key={m.id}>
                <ButtonBase
                  onClick={() => onSelectResult(m.id)}
                  sx={{ width: "100%", flexDirection: "column", alignItems: "stretch", gap: "4px", textAlign: "left", bgcolor: "#F3F6F8", borderRadius: "8px", px: "12px", py: "8px", fontSize: 12, lineHeight: "16px", color: "#4A4A4A" }}
                >
                  <Box sx={{ display: "flex", justifyContent: "space-between", gap: "8px", fontSize: 12, lineHeight: "16px", color: "#4A4A4A" }}>
                    <Box component="span" sx={{ fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {m.author === "me" ? userName : (m.sender ?? contactName)}
                    </Box>
                    <Box component="span" sx={{ flexShrink: 0 }}>
                      {getDayLabel(m.sentAt, labels.days)}, {formatMessageTime(m.sentAt)}
                    </Box>
                  </Box>
                  <Box component="span" sx={{ wordBreak: "break-word", whiteSpace: "pre-wrap" }}>
                    {highlight(m.text, query)}
                  </Box>
                </ButtonBase>
              </li>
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

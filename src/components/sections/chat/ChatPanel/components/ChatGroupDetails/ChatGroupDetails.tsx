import Box from "@mui/material/Box";
import Avatar from "@/components/primitives/Avatar/Avatar";
import Icon from "@/components/primitives/Icon/Icon";
import { CHAT_MEMBER_COLOR, CHAT_MEMBER_TEXT_COLOR } from "../../configs/configChatPanel";
import { getInitials } from "../ChatConversation/utils/getInitials";
import ChatSidePanel from "../ChatSidePanel/ChatSidePanel";
import ChatSidePanelHeader from "../ChatSidePanelHeader/ChatSidePanelHeader";
import { useChatGroupDetails } from "./hooks/useChatGroupDetails";
import type { ChatGroupDetailsProps } from "./ChatGroupDetails.types";

// Figma "Detalhes do grupo": avatar, nome, contexto e lista de pessoas.
export default function ChatGroupDetails({ labels, contact, onClose, onSwitchPanel }: ChatGroupDetailsProps) {
  const { title, closeLabel, contextLabel, context, peopleLabel, initial, members } = useChatGroupDetails({ labels, contact });
  return (
    <ChatSidePanel label={title} onClose={onClose}>
      <ChatSidePanelHeader labels={labels} title={title} closeLabel={closeLabel} onClose={onClose} onSwitchPanel={onSwitchPanel} />

      <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: "16px", display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
        <Box
          sx={{ width: 112, height: 112, flexShrink: 0, borderRadius: "50%", bgcolor: contact.color, color: contact.textColor ?? "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 56, letterSpacing: "1.07px", userSelect: "none" }}
        >
          {initial}
        </Box>
        <Box component="p" sx={{ m: 0, maxWidth: "100%", fontSize: 16, lineHeight: "24px", fontWeight: 700, color: "#4A4A4A", textAlign: "center", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {contact.name}
        </Box>

        <Box sx={{ width: "100%", display: "flex", alignItems: "center", gap: "8px", pb: "16px", borderBottom: "1px solid #E9EFF2", color: "#4A4A4A" }}>
          <Icon name="description" size={20} />
          <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
            <Box component="span" sx={{ fontSize: 14, lineHeight: "21px" }}>{contextLabel}</Box>
            <Box component="span" sx={{ fontSize: 14, fontWeight: 600, letterSpacing: "0.25px", lineHeight: "21px" }}>{context}</Box>
          </Box>
        </Box>

        <Box component="p" sx={{ m: 0, width: "100%", fontSize: 14, lineHeight: "21px", color: "#4A4A4A" }}>{peopleLabel}</Box>

        {members.map((member) => (
          <Box key={member.avatarName} sx={{ width: "100%", display: "flex", alignItems: "flex-start", gap: "8px", p: "4px" }}>
            <Avatar initials={getInitials(member.avatarName)} color={CHAT_MEMBER_COLOR} textColor={CHAT_MEMBER_TEXT_COLOR} size={28} />
            <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", fontSize: 12, lineHeight: "16px", color: "#4A4A4A", whiteSpace: "nowrap" }}>
              <Box component="span" sx={{ fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis" }}>{member.name}</Box>
              <Box component="span" sx={{ overflow: "hidden", textOverflow: "ellipsis" }}>{member.role}</Box>
            </Box>
          </Box>
        ))}
      </Box>
    </ChatSidePanel>
  );
}

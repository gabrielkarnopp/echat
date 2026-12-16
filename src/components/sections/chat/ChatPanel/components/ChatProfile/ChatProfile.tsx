import Box from "@mui/material/Box";
import Icon from "@/components/primitives/Icon/Icon";
import type { IconName } from "@/components/primitives/Icon/Icon.types";
import ChatSidePanel from "../ChatSidePanel/ChatSidePanel";
import ChatSidePanelHeader from "../ChatSidePanelHeader/ChatSidePanelHeader";
import type { ChatContact, ChatLabels, ChatMenuAction, ChatProfile as ChatProfileData } from "../../ChatPanel.types";

interface ChatProfileProps {
  labels: ChatLabels;
  contact: ChatContact;
  profile: ChatProfileData;
  onClose: () => void;
  onSwitchPanel: (action: ChatMenuAction) => void;
}

type FieldKey = keyof ChatProfileData;

// Linhas do Figma: duas colunas, depois uma, duas e por fim itens em linha cheia.
const ROWS: { icon: IconName; key: FieldKey }[][] = [
  [
    { icon: "verifiedUser", key: "role" },
    { icon: "alternateEmail", key: "username" },
  ],
  [{ icon: "description", key: "bio" }],
  [
    { icon: "schedule", key: "localTime" },
    { icon: "history", key: "lastLogin" },
  ],
  [{ icon: "mail", key: "email" }],
  [{ icon: "calendarToday", key: "createdAt" }],
];

// Campos sem dado ("-") não são exibidos.
const isFilled = (value: string) => value.trim() !== "" && value.trim() !== "-";

export default function ChatProfile({ labels, contact, profile, onClose, onSwitchPanel }: ChatProfileProps) {
  const text = labels.profile;
  const rows = ROWS.map((row) => row.filter((field) => isFilled(profile[field.key]))).filter((row) => row.length > 0);
  return (
    <ChatSidePanel label={text.title} onClose={onClose}>
      <ChatSidePanelHeader labels={labels} title={text.title} closeLabel={text.close} onClose={onClose} onSwitchPanel={onSwitchPanel} />

      <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: "16px", display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
        <Box
          sx={{
            width: 112,
            height: 112,
            flexShrink: 0,
            borderRadius: "50%",
            bgcolor: contact.color,
            color: contact.textColor ?? "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 56,
            letterSpacing: "1.07px",
            userSelect: "none",
          }}
        >
          {contact.initials}
        </Box>
        <Box component="p" sx={{ m: 0, maxWidth: "100%", fontSize: 16, lineHeight: "24px", fontWeight: 700, color: "#4A4A4A", textAlign: "center", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {contact.name}
        </Box>

        {rows.length === 0 && (
          <Box component="p" sx={{ m: 0, fontSize: 14, lineHeight: "20px", color: "#4A4A4A", textAlign: "center" }}>
            {text.empty}
          </Box>
        )}
        {rows.map((row) => (
          <Box key={row.map((f) => f.key).join("-")} sx={{ width: "100%", display: "flex", gap: "24px", alignItems: "flex-start" }}>
            {row.map((field) => (
              <Box key={field.key} sx={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: "8px", color: "#4A4A4A" }}>
                <Icon name={field.icon} size={20} />
                <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
                  <Box component="span" sx={{ fontSize: 14, lineHeight: "21px" }}>
                    {text[field.key]}
                  </Box>
                  <Box component="span" sx={{ fontSize: 14, fontWeight: 600, letterSpacing: "0.25px", lineHeight: "21px", overflowWrap: "anywhere" }}>
                    {profile[field.key]}
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    </ChatSidePanel>
  );
}

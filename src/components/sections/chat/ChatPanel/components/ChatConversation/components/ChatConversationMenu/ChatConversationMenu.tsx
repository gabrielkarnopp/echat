import { useRef } from "react";
import Box from "@mui/material/Box";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Icon from "@/components/primitives/Icon/Icon";
import type { IconName } from "@/components/primitives/Icon/Icon.types";
import type { ChatLabels, ChatMenuAction } from "../../../../ChatPanel.types";

interface ChatConversationMenuProps {
  labels: ChatLabels;
  title?: string;
  anchorEl: HTMLElement | null;
  onClose: () => void;
  onAction: (action: ChatMenuAction) => void;
}

const ITEMS: { action: ChatMenuAction; icon: IconName }[] = [
  { action: "userData", icon: "person" },
  { action: "topics", icon: "speakerNotes" },
  { action: "files", icon: "attachFile" },
  { action: "pinned", icon: "keep" },
];

export default function ChatConversationMenu({ labels, title, anchorEl, onClose, onAction }: ChatConversationMenuProps) {
  // Ao escolher um item o foco vai para o painel que abre; sem escolha (Esc), volta ao botão que abriu o menu.
  const pickedRef = useRef(false);
  const open = Boolean(anchorEl);
  if (open) pickedRef.current = false;
  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      disableRestoreFocus={pickedRef.current}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      transformOrigin={{ vertical: "top", horizontal: "right" }}
      slotProps={{
        paper: {
          sx: {
            mt: "4px",
            p: "8px",
            minWidth: 180,
            bgcolor: "#FFFFFF",
            borderRadius: "4px",
            boxShadow: "0 1px 1px rgba(0,0,0,0.3), 0 2px 3px rgba(0,0,0,0.15)",
          },
        },
        list: { disablePadding: true },
      }}
    >
      {title && (
        <Box component="li" aria-hidden sx={{ listStyle: "none", pb: "4px", width: 178, fontSize: 14, lineHeight: "20px", letterSpacing: "0.25px", color: "#4A4A4A" }}>
          {title}
        </Box>
      )}
      {ITEMS.map(({ action, icon }) => (
        <MenuItem
          key={action}
          onClick={() => {
            pickedRef.current = true;
            onAction(action);
          }}
          sx={{ height: 40, p: "8px", gap: "8px", borderRadius: "4px", fontSize: 14, lineHeight: "20px", letterSpacing: "0.25px", color: "#4A4A4A" }}
        >
          <Icon name={icon} size={24} color="#76899D" />
          {labels.menu[action]}
        </MenuItem>
      ))}
    </Menu>
  );
}

import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Tooltip from "@mui/material/Tooltip";
import Avatar from "@/components/primitives/Avatar/Avatar";
import Icon from "@/components/primitives/Icon/Icon";
import type { ChatContact, ChatLabels } from "../../ChatPanel.types";

interface ChatHeaderProps {
  contact: ChatContact | null;
  labels: ChatLabels;
  isMinimized: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onToggleMinimize: () => void;
  onClose: () => void;
  onOpenInNew: () => void;
}

const actionSx = { width: 24, height: 24, color: "#FFFFFF", borderRadius: "4px" } as const;

export default function ChatHeader({ contact, labels, isMinimized, isExpanded, onToggleExpand, onToggleMinimize, onClose, onOpenInNew }: ChatHeaderProps) {
  return (
    <Box
      sx={{
        height: 48,
        flexShrink: 0,
        px: "16px",
        display: "flex",
        alignItems: "center",
        gap: "16px",
        background: "linear-gradient(90deg, #13283C 0%, #2B4159 51%, #355371 100%)",
        color: "#FFFFFF",
      }}
    >
      <ButtonBase
        onClick={onToggleMinimize}
        aria-label={labels.minimize}
        sx={{ flex: 1, minWidth: 0, justifyContent: "flex-start", gap: "8px", height: 32, borderRadius: "4px" }}
      >
        {contact ? (
          <>
            <Avatar initials={contact.initials} color={contact.color} textColor={contact.textColor} size={24} online={contact.online} />
            <Box
              component="span"
              sx={{ fontSize: 16, lineHeight: "24px", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
            >
              {contact.name}
            </Box>
          </>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/images/echat-logo.png" alt={labels.logoAlt} height={20} style={{ width: "auto" }} />
        )}
      </ButtonBase>

      <Box sx={{ display: "flex", gap: "8px", flexShrink: 0 }}>
        {!isMinimized && (
          <Tooltip title={isExpanded ? labels.collapse : labels.expand}>
            <ButtonBase aria-label={isExpanded ? labels.collapse : labels.expand} aria-pressed={isExpanded} onClick={onToggleExpand} sx={{ ...actionSx, bgcolor: isExpanded ? "rgba(255, 255, 255, 0.2)" : "transparent" }}>
              <Icon name="verticalSplit" size={18} />
            </ButtonBase>
          </Tooltip>
        )}
        <ButtonBase aria-label={labels.openInNew} onClick={onOpenInNew} sx={actionSx}>
          <Icon name="openInNew" size={18} />
        </ButtonBase>
        <ButtonBase aria-label={labels.close} onClick={onClose} sx={actionSx}>
          <Icon name="close" size={20} />
        </ButtonBase>
      </Box>
    </Box>
  );
}

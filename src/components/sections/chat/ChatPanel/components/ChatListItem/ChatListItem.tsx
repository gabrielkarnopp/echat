import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import type { IconName } from "@/components/primitives/Icon/Icon.types";
import Avatar from "@/components/primitives/Avatar/Avatar";
import Icon from "@/components/primitives/Icon/Icon";
import type { ChatContact, ChatLabels, ChatListDensity } from "../../ChatPanel.types";
import { useChatListItem } from "./hooks/useChatListItem";

interface ChatListItemProps {
  contact: ChatContact;
  selected: boolean;
  repliesLabel?: string;
  density?: ChatListDensity;
  /** Estrela de favorita: só aparece na aba Favoritos. */
  showFavoriteIcon?: boolean;
  /** Rótulos do menu de três pontos; sem ele (ex.: lista de tópicos) o item não mostra o menu. */
  menuLabels?: ChatLabels["listItemMenu"];
  onSelect: (id: string) => void;
  onTogglePin?: (id: string) => void;
  onMarkUnread?: (id: string) => void;
  onToggleMute?: (id: string) => void;
  onToggleArchive?: (id: string) => void;
}

// Figma "Menu de opções (conversas)": item de 40px, ícone de 20px em #9CB1C8 e hover preto 8%.
const MENU_ITEM_SX = {
  height: 40,
  p: "8px",
  gap: "8px",
  borderRadius: "4px",
  fontSize: 14,
  lineHeight: "20px",
  letterSpacing: "0.25px",
  color: "#4A4A4A",
  "&:hover": { bgcolor: "rgba(0, 0, 0, 0.08)" },
  "&.Mui-focusVisible": { bgcolor: "rgba(0, 0, 0, 0.08)" },
} as const;

// Espaçamento vertical por densidade (menu "Densidade"); espaçoso é o layout original do Figma.
const DENSITY_PADDING: Record<ChatListDensity, string> = { spacious: "8px", default: "6px 8px", compact: "2px 8px" };

// Estados do Figma (Chat): default, hover (azul 8%) e selected (azul 16% + borda #0094EE), com badge de não lidas,
// contador de respostas (tópicos), ícones de fixada/favoritada e, no hover, o menu de três pontos no lugar do horário.
export default function ChatListItem({ contact, selected, repliesLabel, density = "spacious", showFavoriteIcon = false, menuLabels, onSelect, onTogglePin, onMarkUnread, onToggleMute, onToggleArchive }: ChatListItemProps) {
  const badge = contact.unreadCount;
  const { menuAnchor, handlers } = useChatListItem();
  const menuOpen = Boolean(menuAnchor);

  function handleAction(action?: (id: string) => void) {
    handlers.handleCloseMenu();
    action?.(contact.id);
  }

  // Fixada usa o ícone "keep_off" (Figma "conversa fixada"); as demais, "keep".
  const menuItems: { icon: IconName; label: string; onClick: () => void }[] = menuLabels
    ? [
        { icon: "openInNew", label: menuLabels.open, onClick: () => handleAction(onSelect) },
        { icon: contact.pinned ? "keepOff" : "keep", label: contact.pinned ? menuLabels.unpin : menuLabels.pin, onClick: () => handleAction(onTogglePin) },
        { icon: "markChatUnread", label: menuLabels.markUnread, onClick: () => handleAction(onMarkUnread) },
        { icon: "notificationsOff", label: contact.muted ? menuLabels.unmute : menuLabels.mute, onClick: () => handleAction(onToggleMute) },
        { icon: "archive", label: contact.archived ? menuLabels.unarchive : menuLabels.archive, onClick: () => handleAction(onToggleArchive) },
      ]
    : [];

  return (
    <Box
      sx={{
        position: "relative",
        // No hover o horário some e o espaço dele encolhe para os 16px do menu: pin/estrela ficam a 4px dos três pontos.
        "&:hover .chat-item-time, &:focus-within .chat-item-time": { visibility: "hidden", width: 16, overflow: "hidden" },
        "&:hover .chat-item-kebab, &:focus-within .chat-item-kebab": { opacity: 1 },
      }}
    >
      <ButtonBase
        onClick={() => onSelect(contact.id)}
        aria-current={selected ? "true" : undefined}
        sx={{
          width: "100%",
          p: DENSITY_PADDING[density],
          gap: "8px",
          alignItems: "flex-start",
          justifyContent: "flex-start",
          textAlign: "left",
          borderRadius: "4px",
          // Borda desenhada por sombra interna para não alterar o tamanho entre os estados.
          boxShadow: selected ? "inset 0 0 0 1px #0094EE" : "none",
          bgcolor: selected ? "rgba(0, 148, 238, 0.16)" : "transparent",
          "&:hover": { bgcolor: selected ? "rgba(0, 148, 238, 0.16)" : "rgba(0, 148, 238, 0.08)" },
        }}
      >
        <Avatar initials={contact.initials} color={contact.color} textColor={contact.textColor} size={40} online={contact.online} />
        <Box sx={{ flex: 1, minWidth: 0, display: "flex", alignItems: "stretch", gap: "16px", color: "#4A4A4A" }}>
          <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
            <Box component="span" sx={{ fontSize: 16, lineHeight: "24px", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {contact.name}
            </Box>
            <Box component="span" sx={{ fontSize: 12, lineHeight: "16px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {contact.preview}
            </Box>
            {repliesLabel && (
              <Box sx={{ display: "flex", alignItems: "center", gap: "4px", pt: "4px", fontSize: 12 }}>
                <Icon name="forum" size={16} />
                <Box component="span" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {repliesLabel}
                </Box>
              </Box>
            )}
          </Box>
          <Box sx={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "space-between" }}>
            <Box sx={{ display: "flex", alignItems: "flex-start", gap: "4px", color: "#666666" }}>
              {contact.muted && <Icon name="notificationsOff" size={16} />}
              {contact.pinned && <Icon name="keepFilled" size={16} />}
              {showFavoriteIcon && contact.favorite && <Icon name="starFilled" size={16} />}
              <Box component="span" className="chat-item-time" sx={{ fontSize: 12, lineHeight: "16px", whiteSpace: "nowrap", color: "#4A4A4A", textAlign: "right", ...(menuOpen && { visibility: "hidden", width: 16, overflow: "hidden" }) }}>
                {contact.time}
              </Box>
            </Box>
            {badge ? (
              <Box
                component="span"
                sx={{ minWidth: 16, maxWidth: 34, px: "2px", boxSizing: "border-box", overflow: "hidden", bgcolor: "#E9786B", borderRadius: "100px", color: "#FFFFFF", fontSize: 10, fontWeight: 500, lineHeight: "16px", letterSpacing: "0.5px", textAlign: "center" }}
              >
                {badge}
              </Box>
            ) : null}
          </Box>
        </Box>
      </ButtonBase>

      {menuLabels && (
        <>
          <IconButton
            className="chat-item-kebab"
            aria-label={menuLabels.options}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={handlers.handleOpenMenu}
            sx={{ position: "absolute", top: density === "spacious" ? 4 : density === "default" ? 2 : 0, right: 4, width: 24, height: 24, p: "4px", borderRadius: "4px", color: "#666666", opacity: menuOpen ? 1 : 0, "&:focus-visible": { opacity: 1 } }}
          >
            <Icon name="moreVert" size={16} />
          </IconButton>
          <Menu
            anchorEl={menuAnchor}
            open={menuOpen}
            onClose={handlers.handleCloseMenu}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
            slotProps={{ paper: { sx: { width: 306, maxWidth: "calc(100vw - 32px)", boxSizing: "border-box", p: "8px", bgcolor: "#FFFFFF", border: "1px solid #E5EBF0", borderRadius: "4px", boxShadow: "0 4px 12px rgba(19, 40, 60, 0.16)" } }, list: { sx: { p: 0 } } }}
          >
            {menuItems.map((item) => (
              <MenuItem key={item.icon} onClick={item.onClick} sx={MENU_ITEM_SX}>
                <Box sx={{ width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "#9CB1C8" }}>
                  <Icon name={item.icon} size={20} />
                </Box>
                {item.label}
              </MenuItem>
            ))}
          </Menu>
        </>
      )}
    </Box>
  );
}

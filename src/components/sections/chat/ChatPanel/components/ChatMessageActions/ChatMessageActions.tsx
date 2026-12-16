import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Tooltip from "@mui/material/Tooltip";
import Icon from "@/components/primitives/Icon/Icon";
import type { IconName } from "@/components/primitives/Icon/Icon.types";
import type { ChatMessageActionsProps } from "./ChatMessageActions.types";

export const QUICK_REACTIONS = ["😂", "😊", "👍", "🎉"];

// Alvo de 28px (acima do mínimo de 24px do WCAG 2.2); o ícone continua com 20px.
const buttonSx = { width: 28, height: 28, borderRadius: "2px", color: "#4A4A4A", "&:hover": { bgcolor: "#F3F6F8" }, "&.Mui-disabled": { color: "#76899D" } };

// Figma: caixa de ações da mensagem (reações rápidas | responder, tópico, favoritar, encaminhar, fixar).
export default function ChatMessageActions({ labels, isPinned, reactions = [], isFavorite = false, onTogglePin, onReply, onThread, onReact, onToggleFavorite }: ChatMessageActionsProps) {
  const actions: { icon: IconName; label: string; onClick?: () => void; pressed?: boolean; disabled?: boolean }[] = [
    { icon: "reply", label: labels.reply, onClick: onReply },
    { icon: "forum", label: labels.thread, onClick: onThread },
    { icon: isFavorite ? "star" : "starBorder", label: isFavorite ? labels.unfavorite : labels.favorite, onClick: onToggleFavorite, pressed: isFavorite },
    // Encaminhar e "mais reações" ficam ocultos até existir o fluxo.
  ];

  const pinLabel = isPinned ? labels.unpin : labels.pin;

  return (
    <Box
      role="toolbar"
      aria-label={labels.label}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: "2px",
        px: "4px",
        py: "2px",
        bgcolor: "#FFFFFF",
        border: "1px solid #E9EFF2",
        borderRadius: "4px",
        whiteSpace: "nowrap",
      }}
    >
      {QUICK_REACTIONS.map((emoji) => {
        const pressed = reactions.includes(emoji);
        return (
          <ButtonBase
            key={emoji}
            aria-label={labels.react.replace("{emoji}", emoji)}
            aria-pressed={pressed}
            onClick={() => onReact?.(emoji)}
            sx={{ ...buttonSx, fontSize: 16, lineHeight: 1, bgcolor: pressed ? "#E3EEF1" : "transparent" }}
          >
            {emoji}
          </ButtonBase>
        );
      })}
      <Box sx={{ display: "flex", alignItems: "center", gap: "2px", pl: "4px", borderLeft: "1px solid #E9EFF2" }}>
        {actions.map((action) => (
          <Tooltip key={action.icon} title={action.disabled ? `${action.label} (${labels.comingSoon})` : action.label}>
            <span>
              <ButtonBase aria-label={action.label} aria-pressed={action.pressed} disabled={action.disabled} onClick={action.onClick} sx={{ ...buttonSx, color: action.pressed ? "#C48A00" : "#4A4A4A", "&.Mui-disabled": buttonSx["&.Mui-disabled"] }}>
                <Icon name={action.icon} size={20} />
              </ButtonBase>
            </span>
          </Tooltip>
        ))}
        <Tooltip title={pinLabel}>
          <ButtonBase
            aria-label={pinLabel}
            aria-pressed={isPinned}
            onClick={onTogglePin}
            sx={{ ...buttonSx, color: isPinned ? "#0094EE" : "#4A4A4A" }}
          >
            <Icon name="keep" size={20} />
          </ButtonBase>
        </Tooltip>
      </Box>
    </Box>
  );
}

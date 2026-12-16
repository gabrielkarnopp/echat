import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Icon from "@/components/primitives/Icon/Icon";
import Pin from "@/components/primitives/Pin/Pin";
import ChatMessageActions from "../ChatMessageActions/ChatMessageActions";
import { useChatBubble } from "./hooks/useChatBubble";
import type { ChatBubbleProps } from "./ChatBubble.types";

export default function ChatBubble({
  author,
  state = "default",
  mention = false,
  actionLabels,
  onTogglePin,
  onReply,
  onThread,
  quote,
  quoteTitle,
  replyCountLabel,
  maxWidth = "75%",
  highlighted = false,
  messageId,
  time,
  dateTime,
  reactions = [],
  onReact,
  isFavorite = false,
  onToggleFavorite,
  children,
}: ChatBubbleProps) {
  const isMe = author === "me";
  const isMention = !isMe && (mention || state === "mention");
  const isPinned = state === "pinned";
  const { actionsOpen, handlers } = useChatBubble();

  return (
    <Box
      data-message-id={messageId}
      sx={{ alignSelf: isMe ? "flex-end" : "flex-start", maxWidth, minWidth: 0, display: "flex", flexDirection: "column", alignItems: isMe ? "flex-end" : "flex-start", gap: "4px" }}
    >
      {quote && (
        // Figma: a citação é uma caixa cinza acima do balão, com ícone de resposta e o trecho citado.
        <Box sx={{ width: 316, maxWidth: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "8px", p: "8px", bgcolor: "#E2E3E5", border: "1px solid #383D41", borderRadius: "4px", color: "#4A4A4A", letterSpacing: "0.25px" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: "8px", fontSize: 14 }}>
            <Icon name="reply" size={20} />
            <Box component="span" sx={{ minWidth: 0 }}>{quoteTitle}</Box>
          </Box>
          <Box sx={{ fontSize: 12, lineHeight: "16px", wordBreak: "break-word", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{quote.text}</Box>
        </Box>
      )}
      <Box
        // Focável para que a barra de ações (que abre em :focus-within) seja alcançada pelo teclado.
        tabIndex={0}
        role="group"
        data-chat-bubble=""
        data-actions-open={actionsOpen ? "" : undefined}
        onClick={handlers.handleClick}
        onBlur={handlers.handleBlur}
        onKeyDown={handlers.handleKeyDown}
        sx={{
          position: "relative",
          boxSizing: "border-box",
          bgcolor: isMe ? "#BFD8F3" : isMention ? "#FFF3CD" : "#F3F6F8",
          border: isMention ? "1px solid #856404" : "none",
          // Figma: o canto junto ao autor é reto (cinza: topo esquerdo; azul: topo direito).
          borderRadius: isMe ? "4px 0 4px 4px" : "0 4px 4px 4px",
          p: isMention ? "7px" : "8px",
          fontSize: 14, lineHeight: "normal",
          fontFamily: "Inter, var(--font-red-hat-display), sans-serif",
          color: "#4A4A4A",
          wordBreak: "break-word",
          whiteSpace: "pre-wrap",
          // Mensagem escolhida na coluna de fixadas.
          boxShadow: highlighted ? "0 0 0 2px #0094EE" : "none",
          "&:hover .message-actions, &:focus-within .message-actions, &[data-actions-open] .message-actions": { display: "block" },
          "&:focus-visible": { outline: "2px solid #306FEF", outlineOffset: 2 },
        }}
      >
        {children}
        {isPinned && (
          <Box
            sx={{
              position: "absolute",
              bottom: "-12px",
              ...(isMe ? { left: "-12px" } : { right: "-12px" }),
              // O pin vaza para fora do balão: sem z-index, o balão seguinte (posterior no DOM) cobre parte do clique.
              zIndex: 1,
            }}
          >
            <Pin tone={isMe ? "blue" : "white"} label={actionLabels ? actionLabels.unpin : undefined} onClick={onTogglePin} />
          </Box>
        )}
        {actionLabels && onTogglePin && (
          // Caixa de ações no hover, acima do balão e alinhada ao lado do autor. O padding inferior mantém o hover contínuo.
          <Box
            className="message-actions"
            sx={{ display: "none", position: "absolute", bottom: "100%", pb: "2px", zIndex: 2, ...(isMe ? { right: 0 } : { left: 0 }) }}
          >
            <ChatMessageActions labels={actionLabels} isPinned={isPinned} reactions={reactions} isFavorite={isFavorite} onTogglePin={onTogglePin} onReply={onReply} onThread={onThread} onReact={onReact} onToggleFavorite={onToggleFavorite} />
          </Box>
        )}
      </Box>
      {reactions.length > 0 && (
        <Box sx={{ display: "flex", gap: "4px", flexWrap: "wrap", justifyContent: isMe ? "flex-end" : "flex-start" }}>
          {reactions.map((emoji) => (
            <ButtonBase
              key={emoji}
              aria-label={actionLabels?.react.replace("{emoji}", emoji) ?? emoji}
              aria-pressed
              onClick={() => onReact?.(emoji)}
              sx={{ minHeight: 24, px: "8px", gap: "4px", borderRadius: "12px", bgcolor: "#E3EEF1", border: "1px solid #BFD8F3", fontSize: 12, lineHeight: "16px", color: "#4A4A4A" }}
            >
              {emoji} 1
            </ButtonBase>
          ))}
        </Box>
      )}
      {time && (
        <Box component="time" dateTime={dateTime} sx={{ display: "flex", alignItems: "center", gap: "4px", px: "4px", fontSize: 12, lineHeight: "16px", color: "#6B6B6B" }}>
          {isFavorite && <Icon name="star" size={12} color="#C48A00" />}
          {time}
        </Box>
      )}
      {replyCountLabel && (
        <ButtonBase
          onClick={onThread}
          disabled={!onThread}
          sx={{ px: "4px", gap: "4px", borderRadius: "4px", fontSize: 12, lineHeight: "16px", fontWeight: 500, color: "#304A64", "&:hover": { textDecoration: "underline" }, "&.Mui-disabled": { color: "#304A64" } }}
        >
          <Icon name="forum" size={16} />
          {replyCountLabel}
        </ButtonBase>
      )}
    </Box>
  );
}

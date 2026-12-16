import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import InputBase from "@mui/material/InputBase";
import Popover from "@mui/material/Popover";
import Tooltip from "@mui/material/Tooltip";
import Icon from "@/components/primitives/Icon/Icon";
import type { IconName } from "@/components/primitives/Icon/Icon.types";
import Avatar from "@/components/primitives/Avatar/Avatar";
import { CHAT_EMOJIS, CHAT_MEMBER_COLOR, CHAT_MEMBER_TEXT_COLOR } from "../../../../configs/configChatPanel";
import { useChatComposer } from "./hooks/useChatComposer";
import { useChatComposerSuggestions } from "./hooks/useChatComposerSuggestions";
import type { ChatComposerProps } from "./ChatComposer.types";

// Figma "default" / "resposta": campo de texto (com citação opcional) + barra de ferramentas.
export default function ChatComposer({ labels, draft, replyTo, inputRef, onDraft, onSend, onCancelReply, onAttach }: ChatComposerProps) {
  const text = labels.composer;
  const { height, areaRef, minHeight, fileInputRef, emojiAnchor, handlers } = useChatComposer({ onAttach });
  const suggestions = useChatComposerSuggestions(draft, onDraft, inputRef);
  // Só aparecem ferramentas que funcionam. Formatação, ditado e áudio voltam quando tiverem função.
  const tools: { icon: IconName; label: string; onClick?: (event: { currentTarget: HTMLElement }) => void; disabled?: boolean; popup?: boolean }[] = [
    { icon: "add", label: text.attach, onClick: handlers.handleAttachClick, disabled: !onAttach },
    { icon: "sentimentSatisfied", label: text.emoji, onClick: handlers.handleOpenEmoji, popup: true },
    { icon: "alternateEmail", label: text.mention, onClick: () => suggestions.handlers.insertTrigger("@") },
    { icon: "tag", label: text.protocol, onClick: () => suggestions.handlers.insertTrigger("#") },
  ];

  function handlePickEmoji(emoji: string) {
    onDraft(draft + emoji);
    handlers.handleCloseEmoji();
    inputRef.current?.focus();
  }

  return (
    <Box sx={{ position: "relative", flexShrink: 0, m: "8px", display: "flex", flexDirection: "column", border: "1px solid #E9EFF2", borderRadius: "3px" }}>
      {suggestions.open && (
        <Box
          role="listbox"
          aria-label={suggestions.kind === "mention" ? text.mentionList : text.protocolList}
          sx={{ position: "absolute", left: 0, right: 0, bottom: "100%", mb: "4px", zIndex: 3, maxHeight: 220, overflowY: "auto", bgcolor: "#FFFFFF", border: "1px solid #E9EFF2", borderRadius: "4px", boxShadow: "0 2px 8px rgba(19,40,60,0.16)", py: "4px" }}
        >
          {suggestions.items.length === 0 ? (
            <Box sx={{ px: "12px", py: "8px", fontSize: 14, lineHeight: "20px", color: "#4A4A4A" }}>{suggestions.kind === "mention" ? text.noMention : text.noProtocol}</Box>
          ) : (
            suggestions.items.map((item, i) => (
              <ButtonBase
                key={item.id}
                role="option"
                aria-selected={i === suggestions.activeIndex}
                // mouseDown evita que o campo perca o foco antes da seleção.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => suggestions.handlers.select(item)}
                onMouseEnter={() => suggestions.handlers.setActiveIndex(i)}
                sx={{ width: "100%", justifyContent: "flex-start", gap: "8px", px: "12px", py: "6px", fontSize: 14, lineHeight: "20px", textAlign: "left", color: "#4A4A4A", bgcolor: i === suggestions.activeIndex ? "#F0F5F8" : "transparent" }}
              >
                {item.kind === "mention" ? <Avatar initials={item.initials ?? ""} color={CHAT_MEMBER_COLOR} textColor={CHAT_MEMBER_TEXT_COLOR} size={24} /> : <Icon name="tag" size={20} />}
                <Box component="span" sx={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {item.label}
                </Box>
              </ButtonBase>
            ))
          )}
        </Box>
      )}
      {/* Alça de redimensionamento : arraste para ajustar a altura do campo. */}
      <Box
        role="separator"
        aria-orientation="horizontal"
        tabIndex={0}
        aria-label={labels.resize}
        onPointerDown={handlers.handleResizeStart}
        onPointerMove={handlers.handleResizeMove}
        onPointerUp={handlers.handleResizeEnd}
        onPointerCancel={handlers.handleResizeEnd}
        sx={{
          position: "absolute",
          top: -10,
          left: 0,
          right: 0,
          height: 20,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "ns-resize",
          touchAction: "none",
          color: "#4A4A4A",
          zIndex: 1,
          // O ícone só aparece ao passar o mouse (ou ao focar/arrastar).
          "& .composer-resize-icon": { opacity: 0, transition: "opacity 120ms ease" },
          "&:hover .composer-resize-icon, &:focus-visible .composer-resize-icon, &:active .composer-resize-icon": { opacity: 1 },
        }}
      >
        <Box component="span" className="composer-resize-icon" sx={{ display: "flex", bgcolor: "#FFFFFF", borderRadius: "4px" }}>
          <Icon name="dragHandle" size={20} />
        </Box>
      </Box>
      <Box ref={areaRef} sx={{ px: "8px", pt: "8px", pb: "8px", minHeight, ...(height ? { height } : {}), overflowY: "auto", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "10px" }}>
        {replyTo && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: "8px", p: "8px", bgcolor: "#E2E3E5", border: "1px solid #383D41", borderRadius: "4px", color: "#4A4A4A", fontSize: 14, lineHeight: "20px", letterSpacing: "0.25px" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Icon name="reply" size={20} />
              <Box component="span" sx={{ flex: 1, minWidth: 0 }}>
                {text.replyingTo.replace("{name}", replyTo.author)}
              </Box>
              <ButtonBase aria-label={text.cancelReply} onClick={onCancelReply} sx={{ width: 20, height: 20, borderRadius: "4px" }}>
                <Icon name="close" size={16} />
              </ButtonBase>
            </Box>
            <Box sx={{ wordBreak: "break-word", whiteSpace: "pre-wrap", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{replyTo.text}</Box>
          </Box>
        )}
        <InputBase
          multiline
          inputRef={inputRef}
          value={draft}
          onChange={(e) => suggestions.handlers.handleChange(e.target as HTMLTextAreaElement)}
          onSelect={(e) => suggestions.handlers.syncCaret(e.target as HTMLTextAreaElement)}
          onKeyDown={(e) => {
            if (suggestions.handlers.handleKeyDown(e)) return;
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onSend();
            }
            if (e.key === "Escape" && replyTo) onCancelReply();
          }}
          placeholder={labels.placeholder}
          inputProps={{ "aria-label": labels.placeholder, "data-chat-composer-input": "" }}
          sx={{ flex: 1, alignItems: "flex-start", fontSize: 14, lineHeight: "20px", letterSpacing: "0.25px", "&.Mui-focused": { outline: "none" }, "& textarea::placeholder": { color: "#4A4A4A", opacity: 1 } }}
        />
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", pl: "8px", py: "4px", bgcolor: "#F9FBFC", borderRadius: "0 0 4px 4px" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: "2px", pr: "8px", borderRight: "1px solid #9CB1C8", color: "#4A4A4A" }}>
          {tools.map((tool) => (
            <Tooltip key={tool.icon} title={tool.label}>
              <span style={{ display: "flex" }}>
                <ButtonBase
                  aria-label={tool.label}
                  aria-haspopup={tool.popup ? "true" : undefined}
                  disabled={tool.disabled}
                  onClick={tool.onClick}
                  sx={{ width: 32, height: 32, borderRadius: "4px", "&.Mui-disabled": { color: "#76899D" } }}
                >
                  <Icon name={tool.icon} size={20} />
                </ButtonBase>
              </span>
            </Tooltip>
          ))}
          {onAttach && <input ref={fileInputRef} type="file" multiple hidden tabIndex={-1} aria-hidden onChange={handlers.handleFilesChosen} />}
          <Popover
            open={Boolean(emojiAnchor)}
            anchorEl={emojiAnchor}
            onClose={handlers.handleCloseEmoji}
            anchorOrigin={{ vertical: "top", horizontal: "left" }}
            transformOrigin={{ vertical: "bottom", horizontal: "left" }}
            slotProps={{ paper: { sx: { p: "8px", borderRadius: "4px" } } }}
          >
            <Box role="group" aria-label={text.emojiList} sx={{ display: "grid", gridTemplateColumns: "repeat(8, 32px)", gap: "2px" }}>
              {CHAT_EMOJIS.map((emoji) => (
                <ButtonBase key={emoji} aria-label={emoji} onClick={() => handlePickEmoji(emoji)} sx={{ width: 32, height: 32, borderRadius: "4px", fontSize: 18 }}>
                  {emoji}
                </ButtonBase>
              ))}
            </Box>
          </Popover>
        </Box>
        <Tooltip title={text.sendHint}>
          <span style={{ marginLeft: "auto", marginRight: 8, display: "flex" }}>
            <ButtonBase aria-label={labels.send} onClick={onSend} disabled={!draft.trim()} sx={{ width: 32, height: 32, borderRadius: "4px", color: "#304A64", "&.Mui-disabled": { color: "#76899D" } }}>
              <Icon name="send" size={20} />
            </ButtonBase>
          </span>
        </Tooltip>
      </Box>
    </Box>
  );
}

import { Fragment } from "react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Avatar from "@/components/primitives/Avatar/Avatar";
import Icon from "@/components/primitives/Icon/Icon";
import ChatBubble from "../ChatBubble/ChatBubble";
import ChatComposer from "./components/ChatComposer/ChatComposer";
import ChatConversationMenu from "./components/ChatConversationMenu/ChatConversationMenu";
import { CHAT_MEMBER_COLOR, CHAT_MEMBER_TEXT_COLOR, CHAT_USER } from "../../configs/configChatPanel";
import { useChatConversation } from "./hooks/useChatConversation";
import { formatMessageTime } from "./utils/formatMessageTime";
import { getDayKey, getDayLabel } from "./utils/getDayLabel";
import { getInitials } from "./utils/getInitials";
import { splitMentions } from "./utils/splitMentions";
import type { ChatContact, ChatLabels, ChatMessage, ChatMessageFocus, ChatMessageReply } from "../../ChatPanel.types";

interface ChatConversationProps {
  labels: ChatLabels;
  contact: ChatContact;
  messages: ChatMessage[];
  draft: string;
  showBack: boolean;
  showContactHeader: boolean;
  leftBorder?: boolean;
  onBack: () => void;
  onOpenProfile: () => void;
  onOpenSearch: () => void;
  onOpenFiles: () => void;
  onOpenTopics: () => void;
  onOpenPinned: () => void;
  pinnedIds?: string[];
  favoriteIds?: string[];
  reactions?: Record<string, string[]>;
  messageFocus?: ChatMessageFocus | null;
  onTogglePin?: (messageId: string) => void;
  onToggleFavorite?: (messageId: string) => void;
  onReact?: (messageId: string, emoji: string) => void;
  onOpenThread?: (messageId: string) => void;
  threadCounts?: Record<string, number>;
  onDraft: (value: string) => void;
  onSend: (replyTo?: ChatMessageReply) => void;
  onAttach?: (fileNames: string[]) => void;
}

const iconButtonSx = { width: 32, height: 32, borderRadius: "4px", color: "#4A4A4A" } as const;

export default function ChatConversation({
  labels,
  contact,
  messages,
  draft,
  showBack,
  showContactHeader,
  leftBorder = true,
  onBack,
  onOpenProfile,
  onOpenSearch,
  onOpenFiles,
  onOpenTopics,
  onOpenPinned,
  pinnedIds = [],
  favoriteIds = [],
  reactions = {},
  messageFocus = null,
  onTogglePin,
  onToggleFavorite,
  onReact,
  onOpenThread,
  threadCounts = {},
  onDraft,
  onSend,
  onAttach,
}: ChatConversationProps) {
  const { isGroup, header, menuAnchor, messagesRef, inputRef, replyTo, hasUnseenMessage, handlers } = useChatConversation({ labels, contact, messages, onSend, onOpenProfile, onOpenFiles, onOpenTopics, onOpenPinned, messageFocus });
  let previousDay: number | null = null;

  const actions = (
    <Box sx={{ display: "flex", alignItems: "center", gap: "4px", flexShrink: 0, color: "#4A4A4A" }}>
      <ButtonBase aria-label={labels.searchInConversation} onClick={onOpenSearch} sx={iconButtonSx}>
        <Icon name="search" size={24} />
      </ButtonBase>
      <ButtonBase
        data-chat-menu-trigger=""
        aria-label={labels.moreOptions}
        aria-haspopup="menu"
        aria-expanded={Boolean(menuAnchor)}
        onClick={handlers.handleOpenMenu}
        sx={iconButtonSx}
      >
        <Icon name="moreVert" size={24} />
      </ButtonBase>
    </Box>
  );

  return (
    <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", bgcolor: "#FFFFFF", borderLeft: showContactHeader && leftBorder ? "1px solid #E9EFF2" : "none" }}>
      {showContactHeader && (
        <Box sx={{ height: 67, boxSizing: "border-box", flexShrink: 0, px: "16px", display: "flex", alignItems: "center", gap: "10px", bgcolor: "#FFFFFF", borderBottom: "1px solid #E9EFF2" }}>
          <Avatar initials={header.initials} color={contact.color} textColor={contact.textColor} size={40} online={header.online} />
          <Box sx={{ flex: 1, minWidth: 0, display: "flex", alignItems: "flex-start", gap: "16px" }}>
            <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", color: "#4A4A4A", fontSize: 12 }}>
              <ButtonBase
                onClick={onOpenProfile}
                sx={{ display: "block", maxWidth: "100%", minHeight: 24, p: 0, fontSize: 16, lineHeight: "24px", fontWeight: 700, fontFamily: "inherit", textAlign: "left", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
              >
                {contact.name}
              </ButtonBase>
              <Box
                component="span"
                sx={{
                  overflow: "hidden",
                  color: "#4A4A4A",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  fontFamily: 'var(--font-red-hat-display), "Red Hat Display", sans-serif',
                  fontSize: 12, lineHeight: "16px",
                  fontStyle: "normal",
                  fontWeight: 400,
                }}
              >
                {header.subtitle}
              </Box>
            </Box>
            {actions}
          </Box>
        </Box>
      )}

      {showBack && (
        // Modo estreito (painel flutuante): sem cabeçalho do contato, a linha "Voltar" também leva a busca e o menu de painéis.
        <Box sx={{ height: 41, flexShrink: 0, display: "flex", alignItems: "center", pr: "8px", borderBottom: "1px solid #E9EFF2" }}>
          <ButtonBase
            onClick={onBack}
            sx={{ flex: 1, height: 41, px: "8px", gap: "8px", justifyContent: "flex-start", fontSize: 12, lineHeight: "16px", color: "text.primary" }}
          >
            <Icon name="chevronLeft" size={16} />
            {labels.back}
          </ButtonBase>
          {actions}
        </Box>
      )}
      <ChatConversationMenu labels={labels} anchorEl={menuAnchor} onClose={handlers.handleCloseMenu} onAction={handlers.handleMenuAction} />

      <Box sx={{ position: "relative", flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
        <Box
          ref={messagesRef}
          role="log"
          aria-label={contact.name}
          onScroll={handlers.handleScroll}
          data-chat-messages=""
          // O padding superior abriga a barra de ações da primeira mensagem, que abre acima do balão.
          sx={{ flex: 1, minHeight: 0, overflowY: "auto", pt: "36px", pb: "16px", px: "8px", display: "flex", flexDirection: "column", gap: "8px" }}
        >
          {messages.length === 0 ? (
            <Box sx={{ m: "auto", display: "flex", flexDirection: "column", alignItems: "center", gap: "18px", maxWidth: "100%" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/chat-empty.svg" alt="" width={359} height={240} style={{ maxWidth: "100%", height: "auto" }} />
              <Box component="p" sx={{ m: 0, fontSize: 16, lineHeight: "24px", color: "#000000", textAlign: "center" }}>
                {labels.empty}
              </Box>
            </Box>
          ) : (
            messages.map((m) => {
              const isPinned = pinnedIds.includes(m.id);
              const day = getDayKey(m.sentAt);
              const separator =
                day !== previousDay ? (
                  <Box sx={{ alignSelf: "center", px: "12px", py: "2px", borderRadius: "12px", bgcolor: "#F3F6F8", fontSize: 12, lineHeight: "16px", color: "#4A4A4A" }}>
                    {getDayLabel(m.sentAt, labels.days)}
                  </Box>
                ) : null;
              previousDay = day;
              const bubble = (
                <ChatBubble
                  messageId={m.id}
                  author={m.author}
                  state={isPinned ? "pinned" : "default"}
                  mention={m.mention}
                  highlighted={messageFocus?.id === m.id}
                  actionLabels={labels.messageActions}
                  maxWidth={isGroup && m.author === "other" ? "100%" : "75%"}
                  time={formatMessageTime(m.sentAt)}
                  dateTime={new Date(m.sentAt).toISOString()}
                  reactions={reactions[m.id]}
                  isFavorite={favoriteIds.includes(m.id)}
                  onTogglePin={onTogglePin ? () => onTogglePin(m.id) : undefined}
                  onToggleFavorite={onToggleFavorite ? () => onToggleFavorite(m.id) : undefined}
                  onReact={onReact ? (emoji) => onReact(m.id, emoji) : undefined}
                  onReply={() => handlers.handleReply(m.id)}
                  onThread={onOpenThread ? () => onOpenThread(m.id) : undefined}
                  replyCountLabel={threadCounts[m.id] ? (threadCounts[m.id] === 1 ? labels.threadPanel.replyCountOne : labels.threadPanel.replyCount.replace("{count}", String(threadCounts[m.id]))) : undefined}
                  quote={m.replyTo}
                  quoteTitle={m.replyTo ? labels.composer.replyingTo.replace("{name}", m.replyTo.author) : undefined}
                >
                  {splitMentions(m.text, CHAT_USER.name).map((part, i) =>
                    part.mention ? (
                      <Box key={i} component="span" sx={{ fontWeight: 700, color: "#856404" }}>
                        {part.text}
                      </Box>
                    ) : (
                      part.text
                    ),
                  )}
                </ChatBubble>
              );
              // Em grupos, as mensagens dos outros mostram avatar e nome do autor (Figma).
              const content =
                !isGroup || m.author !== "other" || !m.sender ? (
                  bubble
                ) : (
                  <Box sx={{ alignSelf: "flex-start", maxWidth: "75%", display: "flex", alignItems: "flex-start", gap: "8px", p: "4px" }}>
                    <Avatar initials={getInitials(m.sender)} color={CHAT_MEMBER_COLOR} textColor={CHAT_MEMBER_TEXT_COLOR} size={28} />
                    <Box sx={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "4px" }}>
                      <Box component="span" sx={{ fontSize: 12, lineHeight: "16px", fontWeight: 700, color: "#4A4A4A" }}>
                        {m.sender}
                      </Box>
                      {bubble}
                    </Box>
                  </Box>
                );
              return (
                <Fragment key={m.id}>
                  {separator}
                  {content}
                </Fragment>
              );
            })
          )}
        </Box>
        {hasUnseenMessage && (
          <ButtonBase
            onClick={handlers.handleJumpToLatest}
            sx={{ position: "absolute", bottom: 8, left: "50%", transform: "translateX(-50%)", minHeight: 32, px: "12px", gap: "4px", borderRadius: "16px", bgcolor: "#304A64", color: "#FFFFFF", fontSize: 12, lineHeight: "16px", boxShadow: "0 2px 6px rgba(19,40,60,0.3)", "&:hover": { bgcolor: "#13283C" } }}
          >
            <Icon name="expandMore" size={16} />
            {labels.jumpToLatest}
          </ButtonBase>
        )}
      </Box>

      <ChatComposer
        labels={labels}
        draft={draft}
        replyTo={replyTo}
        inputRef={inputRef}
        onDraft={onDraft}
        onSend={handlers.handleSend}
        onCancelReply={handlers.handleCancelReply}
        onAttach={onAttach}
      />
    </Box>
  );
}

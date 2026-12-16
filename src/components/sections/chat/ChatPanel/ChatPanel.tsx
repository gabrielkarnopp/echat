"use client";

import Box from "@mui/material/Box";
import Slide from "@mui/material/Slide";
import ChatConversation from "./components/ChatConversation/ChatConversation";
import ChatHeader from "./components/ChatHeader/ChatHeader";
import ChatEmptyState from "./components/ChatEmptyState/ChatEmptyState";
import ChatGroupDetails from "./components/ChatGroupDetails/ChatGroupDetails";
import ChatProfile from "./components/ChatProfile/ChatProfile";
import ChatFiles from "./components/ChatFiles/ChatFiles";
import ChatPinned from "./components/ChatPinned/ChatPinned";
import ChatThread from "./components/ChatThread/ChatThread";
import ChatTopics from "./components/ChatTopics/ChatTopics";
import ChatSearch from "./components/ChatSearch/ChatSearch";
import ChatList from "./components/ChatList/ChatList";
import ModalNewChat from "./components/ModalNewChat/ModalNewChat";
import ChatNotice from "./components/ChatNotice/ChatNotice";
import { CHAT_USER } from "./configs/configChatPanel";
import { useChatPanel } from "./hooks/useChatPanel";
import type { ChatPanelProps } from "./ChatPanel.types";

export default function ChatPanel({ open, onClose, onOpenInNew }: ChatPanelProps) {
  const { labels, layout, list, conversation, handlers, feedback } = useChatPanel();
  const { selected, messages, draft, profile } = conversation;

  // No modo estreito a conversa substitui a lista e o cabeçalho passa a mostrar o contato.
  const headerContact = selected && !layout.isWide ? selected : null;

  return (
    <>
    <Slide direction="up" in={open} mountOnEnter unmountOnExit>
      <Box
        role="dialog"
        aria-label={labels.logoAlt}
        sx={{
          position: "fixed",
          right: 16,
          bottom: 0,
          zIndex: 1300,
          width: layout.width,
          maxWidth: "calc(100vw - 32px)",
          height: layout.isMinimized ? 48 : `min(${layout.height}px, calc(100vh - 16px))`,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          bgcolor: "#FFFFFF",
          borderRadius: "4px 4px 0 0",
          boxShadow: "0 4px 16px rgba(19, 40, 60, 0.24)",
          transition: "height 200ms ease",
        }}
      >
        {!layout.isMinimized && (
          <Box
            role="separator"
            aria-orientation="vertical"
            aria-label={labels.resize}
            aria-valuenow={layout.resizedWidth}
            aria-valuemin={layout.minWidth}
            tabIndex={0}
            onKeyDown={handlers.handleResizeKey}
            onPointerDown={handlers.handleResizeStart}
            onPointerMove={handlers.handleResizeMove}
            onPointerUp={handlers.handleResizeEnd}
            onPointerCancel={handlers.handleResizeEnd}
            sx={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 6,
              zIndex: 1,
              cursor: "ew-resize",
              touchAction: "none",
              "&:hover, &:focus-visible": { bgcolor: "rgba(53, 83, 113, 0.35)" },
              "&:focus-visible": { outline: "2px solid #0094EE", outlineOffset: -2 },
            }}
          />
        )}
        <ChatHeader
          contact={headerContact}
          labels={labels}
          isMinimized={layout.isMinimized}
          isExpanded={layout.isWide}
          onToggleExpand={handlers.handleToggleExpand}
          onToggleMinimize={handlers.handleToggleMinimize}
          onClose={onClose}
          onOpenInNew={onOpenInNew}
        />

        {!layout.isMinimized && (
          // --chat-side-width: no modo estreito a coluna lateral ocupa toda a largura do painel (ver ChatSidePanel).
          <Box sx={{ position: "relative", flex: 1, minHeight: 0, display: "flex", "--chat-side-width": layout.stacked ? "100%" : "405px" }}>
            {layout.showList && !(selected && !layout.isWide) && (
              <ChatList
                fluid={!layout.isWide}
                labels={labels}
                query={list.query}
                filter={list.filter}
                filters={list.filters}
                contacts={list.contacts}
                selectedId={list.selectedId}
                onQuery={handlers.handleQuery}
                onFilter={handlers.handleFilter}
                onSelect={handlers.handleSelect}
                onNewConversation={handlers.handleOpenNewChat}
                onTogglePin={handlers.handleToggleContactPin}
                onMarkUnread={handlers.handleMarkContactUnread}
                onToggleMute={handlers.handleToggleContactMute}
                onToggleArchive={handlers.handleToggleContactArchive}
              />
            )}
            {layout.isWide && !selected && (
              <ChatEmptyState title={labels.noConversationTitle} description={labels.noConversationDescription} actionLabel={labels.newConversation} onAction={handlers.handleOpenNewChat} />
            )}
            {layout.showConversation && selected && (
              <ChatConversation
                labels={labels}
                contact={selected}
                messages={messages}
                draft={draft}
                showBack={!layout.isWide}
                showContactHeader={layout.isWide}
                onBack={handlers.handleBack}
                onOpenProfile={handlers.handleOpenProfile}
                onOpenSearch={handlers.handleOpenSearch}
                onOpenFiles={handlers.handleOpenFiles}
                onOpenTopics={handlers.handleOpenTopics}
                onOpenPinned={handlers.handleOpenPinned}
                pinnedIds={conversation.pinnedIds}
                favoriteIds={conversation.favoriteIds}
                reactions={conversation.reactions}
                messageFocus={conversation.messageFocus}
                onTogglePin={handlers.handleTogglePin}
                onToggleFavorite={handlers.handleToggleFavorite}
                onReact={handlers.handleReact}
                onAttach={handlers.handleAttach}
                onOpenThread={handlers.handleOpenThread}
                threadCounts={conversation.threadCounts}
                onDraft={handlers.handleDraft}
                onSend={handlers.handleSend}
              />
            )}
            {/* Colunas laterais: ao lado da conversa, ocupando o lugar dela (modo estreito) ou sobre ela (janela sem espaço). */}
            <Box sx={layout.sideOverlay ? { position: "absolute", top: 0, right: 0, bottom: 0, zIndex: 2, display: "flex", boxShadow: "-4px 0 12px rgba(19, 40, 60, 0.16)", "&:empty": { display: "none" } } : { display: "contents" }}>
            {layout.showSearch && selected && (
              <ChatSearch
                labels={labels}
                query={conversation.searchQuery}
                results={conversation.searchResults}
                userName={CHAT_USER.name}
                contactName={selected.name}
                onSelectResult={handlers.handleSelectSearchResult}
                onQuery={handlers.handleSearchQuery}
                onClose={handlers.handleCloseSearch}
                onSwitchPanel={handlers.handleSwitchPanel}
              />
            )}
            {layout.showPinned && selected && (
              <ChatPinned labels={labels} messages={conversation.pinned} onSelectMessage={handlers.handleSelectPinned} onClose={handlers.handleClosePinned} onSwitchPanel={handlers.handleSwitchPanel} />
            )}
            {layout.showTopics && selected && (
              <ChatTopics labels={labels} topics={conversation.topics} kind={selected.kind} onClose={handlers.handleCloseTopics} onSwitchPanel={handlers.handleSwitchPanel} />
            )}
            {layout.showThread && selected && conversation.threadParent && (
              <ChatThread
                key={conversation.threadParent.id}
                labels={labels}
                contact={selected}
                parent={conversation.threadParent}
                replies={conversation.threadReplies}
                onSend={handlers.handleSendThread}
                onClose={handlers.handleCloseThread}
                onSwitchPanel={handlers.handleSwitchPanel}
              />
            )}
            {layout.showFiles && selected && (
              <ChatFiles labels={labels} onClose={handlers.handleCloseFiles} onSwitchPanel={handlers.handleSwitchPanel} />
            )}
            {layout.showProfile && selected && selected.kind === "channel" && (
              <ChatGroupDetails labels={labels} contact={selected} onClose={handlers.handleCloseProfile} onSwitchPanel={handlers.handleSwitchPanel} />
            )}
            {layout.showProfile && selected && selected.kind !== "channel" && (
              <ChatProfile
                labels={labels}
                contact={selected}
                profile={profile}
                onClose={handlers.handleCloseProfile}
                onSwitchPanel={handlers.handleSwitchPanel}
              />
            )}
            </Box>
          </Box>
        )}
        <ModalNewChat open={layout.newChatOpen} onClose={handlers.handleCloseNewChat} onCreate={handlers.handleCreateConversation} />
      </Box>
    </Slide>
    {/* Fora do Slide: a transformação do Slide prenderia o aviso (position: fixed) dentro do painel. */}
    <ChatNotice open={feedback.open} message={feedback.message} undoLabel={feedback.undoLabel} onUndo={feedback.onUndo} onClose={feedback.onClose} />
    </>
  );
}

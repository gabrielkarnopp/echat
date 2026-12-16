"use client";

import { Fragment } from "react";
import Box from "@mui/material/Box";
import Avatar from "@/components/primitives/Avatar/Avatar";
import ChatConversation from "../ChatPanel/components/ChatConversation/ChatConversation";
import ChatEmptyState from "../ChatPanel/components/ChatEmptyState/ChatEmptyState";
import ChatList from "../ChatPanel/components/ChatList/ChatList";
import ModalNewChat from "../ChatPanel/components/ModalNewChat/ModalNewChat";
import PageEchatSidePanels from "./components/PageEchatSidePanels/PageEchatSidePanels";
import ChatNotice from "../ChatPanel/components/ChatNotice/ChatNotice";
import NavBarIcon from "./components/NavBarIcon/NavBarIcon";
import { usePageEchat } from "./hooks/usePageEchat";

export default function PageEchat() {
  const { labels, newChatOpen, feedback, list, conversation, apps, footerApps, activeApp, user, handlers } = usePageEchat();
  const { selected, messages, draft } = conversation;

  return (
    <Box sx={{ display: "flex", alignItems: "stretch", height: "calc(100vh - 72px)", minHeight: 480, m: "16px", borderRadius: "4px" }}>
      {/* Trilho de apps */}
      <Box sx={{ width: 60, flexShrink: 0, boxSizing: "border-box", bgcolor: "#FFFFFF", borderRadius: "4px", py: "16px", pr: "12px", display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-end", borderRight: "1px solid #E9EFF2" }}>
        <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-end", width: "100%" }}>
          {apps.map((app, i) => (
            <Fragment key={app.id}>
              {i === 1 && <Box sx={{ width: 36, height: "1px", bgcolor: "#E9EFF2", flexShrink: 0 }} />}
              <NavBarIcon app={app.id} label={app.label} badge={app.badge} selected={activeApp === app.id} onSelect={() => handlers.handleSelectApp(app.id)} />
            </Fragment>
          ))}
        </Box>
        <Box sx={{ display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-end", width: "100%", flexShrink: 0 }}>
          {footerApps.map((app) => (
            <NavBarIcon key={app.id} app={app.id} label={app.label} badge={app.badge} selected={activeApp === app.id} onSelect={() => handlers.handleSelectApp(app.id)} />
          ))}
        </Box>
      </Box>

      {/* Lista de conversas */}
      <Box sx={{ width: 366, flexShrink: 0, ml: "8px", bgcolor: "#FFFFFF", display: "flex", flexDirection: "column", minHeight: 0, overflow: "hidden", border: "1px solid #E9EFF2", borderRadius: "4px 0 0 4px" }}>
        <Box sx={{ flex: 1, minHeight: 0, display: "flex" }}>
          <ChatList
            labels={labels}
            query={list.query}
            filter={list.filter}
            filters={list.filters}
            contacts={list.contacts}
            selectedId={list.selectedId}
            width={366}
            onQuery={handlers.handleQuery}
            onFilter={handlers.handleFilter}
            onSelect={handlers.handleSelect}
            view={list.view}
            onNewConversation={handlers.handleOpenNewChat}
            onTogglePin={handlers.handleToggleContactPin}
            onMarkUnread={handlers.handleMarkContactUnread}
            onToggleMute={handlers.handleToggleContactMute}
            onToggleArchive={handlers.handleToggleContactArchive}
          />
        </Box>
        <Box sx={{ height: 50, p: "8px", display: "flex", gap: "8px", borderTop: "1px solid #E9EFF2", flexShrink: 0 }}>
          <Avatar initials={user.initials} color={user.color} size={28} online />
          <Box sx={{ display: "flex", flexDirection: "column", fontSize: 12, lineHeight: "16px", color: "#4A4A4A", minWidth: 0 }}>
            <Box component="span" sx={{ fontWeight: 700 }}>{user.name}</Box>
            <Box component="span">{user.status}</Box>
          </Box>
        </Box>
      </Box>

      {/* Conversa */}
      <Box sx={{ position: "relative", flex: 1, minWidth: 0, display: "flex", bgcolor: "#FFFFFF", border: "1px solid #E9EFF2", borderLeft: "none", borderRadius: "0 4px 4px 0", overflow: "hidden" }}>
      {selected ? (
        <ChatConversation
          labels={labels}
          contact={selected}
          messages={messages}
          draft={draft}
          showBack={false}
          showContactHeader
          leftBorder={false}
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
      ) : (
        <ChatEmptyState large leftBorder={false} title={labels.noConversationTitle} description={labels.noConversationDescription} actionLabel={labels.newConversation} onAction={handlers.handleOpenNewChat} />
      )}
      {/* Abaixo de 1300px a coluna lateral (405px) abre sobre a conversa em vez de espremê-la. */}
      <Box sx={{ display: "contents", "@media (max-width: 1299px)": { display: "flex", position: "absolute", top: 0, right: 0, bottom: 0, zIndex: 2, boxShadow: "-4px 0 12px rgba(19, 40, 60, 0.16)" }, "&:empty": { display: "none" } }}>
      <PageEchatSidePanels labels={labels} selected={selected} conversation={conversation} handlers={handlers} />
      </Box>
      </Box>
      <ModalNewChat open={newChatOpen} onClose={handlers.handleCloseNewChat} onCreate={handlers.handleCreateConversation} />
      <ChatNotice open={feedback.open} message={feedback.message} undoLabel={feedback.undoLabel} onUndo={feedback.onUndo} onClose={feedback.onClose} />
    </Box>
  );
}

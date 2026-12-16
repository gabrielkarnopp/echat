"use client";

import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Avatar from "@/components/primitives/Avatar/Avatar";
import Icon from "@/components/primitives/Icon/Icon";
import type { IconName } from "@/components/primitives/Icon/Icon.types";
import ChatConversation from "../../../ChatPanel/components/ChatConversation/ChatConversation";
import ChatList from "../../../ChatPanel/components/ChatList/ChatList";
import PageEchatSidePanels from "../PageEchatSidePanels/PageEchatSidePanels";
import type { EchatMobileTab, PageEchatMobileProps } from "./PageEchatMobile.types";

const TAB_ICON: Record<EchatMobileTab, IconName> = { all: "chat", favorites: "starOutline", archived: "archive" };

// Tela do celular: uma tela por vez (lista, conversa ou coluna lateral) e navegação inferior.
export default function PageEchatMobile({ labels, frameLabel, tabs, tab, onTab, list, conversation, handlers }: PageEchatMobileProps) {
  const { selected, messages, draft } = conversation;
  const hasSidePanel = conversation.profileOpen || conversation.searchOpen || conversation.filesOpen || conversation.topicsOpen || conversation.pinnedOpen || (conversation.threadOpen && Boolean(conversation.threadParent));
  const inList = !selected;

  return (
    <Box
      role="region"
      aria-label={frameLabel}
      sx={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        bgcolor: "#FFFFFF",
        // Colunas laterais ocupam a tela inteira do celular.
        "--chat-side-width": "100%",
      }}
    >
        <Box aria-hidden sx={{ height: 44, flexShrink: 0, px: "32px", display: "flex", alignItems: "center", fontSize: 14, fontWeight: 600, background: "#13283C", color: "#FFFFFF" }}>
          9:41
        </Box>
        <Box sx={{ height: 52, flexShrink: 0, px: "16px", display: "flex", alignItems: "center", gap: "12px", background: "linear-gradient(90deg, #13283C 0%, #2B4159 51%, #355371 100%)", color: "#FFFFFF" }}>
          {selected && !hasSidePanel ? (
            <ButtonBase onClick={handlers.handleOpenProfile} sx={{ flex: 1, minWidth: 0, justifyContent: "flex-start", gap: "8px", height: 36, borderRadius: "4px" }}>
              <Avatar initials={selected.initials} color={selected.color} textColor={selected.textColor} size={28} online={selected.online} />
              <Box component="span" sx={{ fontSize: 16, lineHeight: "24px", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {selected.name}
              </Box>
            </ButtonBase>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/images/echat-logo.png" alt={labels.logoAlt} height={22} style={{ width: "auto" }} />
          )}
        </Box>

        <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {inList && (
            <Box sx={{ flex: 1, minHeight: 0, display: "flex" }}>
              <ChatList
                labels={labels}
                query={list.query}
                filter={list.filter}
                filters={list.filters}
                contacts={list.contacts}
                selectedId={list.selectedId}
                width={370}
                view={list.view}
                onQuery={handlers.handleQuery}
                onFilter={handlers.handleFilter}
                onSelect={handlers.handleSelect}
                onNewConversation={handlers.handleOpenNewChat}
                onTogglePin={handlers.handleToggleContactPin}
                onMarkUnread={handlers.handleMarkContactUnread}
                onToggleMute={handlers.handleToggleContactMute}
                onToggleArchive={handlers.handleToggleContactArchive}
              />
            </Box>
          )}
          {selected && hasSidePanel && (
            <Box sx={{ flex: 1, minHeight: 0, display: "flex" }}>
              <PageEchatSidePanels labels={labels} selected={selected} conversation={conversation} handlers={handlers} />
            </Box>
          )}
          {selected && !hasSidePanel && (
            <Box sx={{ flex: 1, minHeight: 0, display: "flex" }}>
              <ChatConversation
                labels={labels}
                contact={selected}
                messages={messages}
                draft={draft}
                showBack
                showContactHeader={false}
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
            </Box>
          )}
        </Box>

        {inList && (
          <Box component="nav" aria-label={frameLabel} sx={{ height: 56, flexShrink: 0, display: "flex", borderTop: "1px solid #E9EFF2", bgcolor: "#FFFFFF" }}>
            {tabs.map((item) => {
              const selectedTab = item.id === tab;
              return (
                <ButtonBase
                  key={item.id}
                  onClick={() => onTab(item.id)}
                  aria-current={selectedTab ? "page" : undefined}
                  sx={{ flex: 1, flexDirection: "column", gap: "2px", fontSize: 12, lineHeight: "16px", fontWeight: selectedTab ? 700 : 400, color: selectedTab ? "#304A64" : "#6B6B6B", "&:focus-visible": { outline: "2px solid #306FEF", outlineOffset: -2 } }}
                >
                  <Icon name={TAB_ICON[item.id]} size={20} />
                  {item.label}
                </ButtonBase>
              );
            })}
          </Box>
        )}
    </Box>
  );
}

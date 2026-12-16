"use client";

import ChatFiles from "../../../ChatPanel/components/ChatFiles/ChatFiles";
import ChatGroupDetails from "../../../ChatPanel/components/ChatGroupDetails/ChatGroupDetails";
import ChatPinned from "../../../ChatPanel/components/ChatPinned/ChatPinned";
import ChatProfile from "../../../ChatPanel/components/ChatProfile/ChatProfile";
import ChatSearch from "../../../ChatPanel/components/ChatSearch/ChatSearch";
import ChatThread from "../../../ChatPanel/components/ChatThread/ChatThread";
import ChatTopics from "../../../ChatPanel/components/ChatTopics/ChatTopics";
import { CHAT_USER } from "../../../ChatPanel/configs/configChatPanel";
import type { PageEchatSidePanelsProps } from "./PageEchatSidePanels.types";

// Colunas laterais da conversa aberta (busca, fixadas, tópicos, thread, arquivos, perfil). Só uma fica aberta por vez.
export default function PageEchatSidePanels({ labels, selected, conversation, handlers }: PageEchatSidePanelsProps) {
  const { profile, profileOpen, searchOpen, filesOpen, topicsOpen, pinnedOpen, searchQuery, searchResults } = conversation;
  if (!selected) return null;

  return (
    <>
      {searchOpen && (
        <ChatSearch
          labels={labels}
          query={searchQuery}
          results={searchResults}
          userName={CHAT_USER.name}
          contactName={selected.name}
          onSelectResult={handlers.handleSelectSearchResult}
          onQuery={handlers.handleSearchQuery}
          onClose={handlers.handleCloseSearch}
          onSwitchPanel={handlers.handleSwitchPanel}
        />
      )}
      {pinnedOpen && <ChatPinned labels={labels} messages={conversation.pinned} onSelectMessage={handlers.handleSelectPinned} onClose={handlers.handleClosePinned} onSwitchPanel={handlers.handleSwitchPanel} />}
      {topicsOpen && <ChatTopics labels={labels} topics={conversation.topics} kind={selected.kind} onClose={handlers.handleCloseTopics} onSwitchPanel={handlers.handleSwitchPanel} />}
      {conversation.threadOpen && conversation.threadParent && (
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
      {filesOpen && <ChatFiles labels={labels} onClose={handlers.handleCloseFiles} onSwitchPanel={handlers.handleSwitchPanel} />}
      {profileOpen && selected.kind === "channel" && <ChatGroupDetails labels={labels} contact={selected} onClose={handlers.handleCloseProfile} onSwitchPanel={handlers.handleSwitchPanel} />}
      {profileOpen && selected.kind !== "channel" && <ChatProfile labels={labels} contact={selected} profile={profile} onClose={handlers.handleCloseProfile} onSwitchPanel={handlers.handleSwitchPanel} />}
    </>
  );
}

import type { ChatContact, ChatLabels } from "../../../ChatPanel/ChatPanel.types";
import type { useChatPanel } from "../../../ChatPanel/hooks/useChatPanel";

type PageEchatState = ReturnType<typeof useChatPanel>;

export interface PageEchatSidePanelsProps {
  labels: ChatLabels;
  selected: ChatContact | null;
  conversation: PageEchatState["conversation"];
  handlers: PageEchatState["handlers"];
}

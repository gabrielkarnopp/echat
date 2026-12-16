import type { ChatLabels } from "../../../ChatPanel/ChatPanel.types";
import type { useChatPanel } from "../../../ChatPanel/hooks/useChatPanel";

type PageEchatState = ReturnType<typeof useChatPanel>;

export type EchatMobileTab = "all" | "favorites" | "archived";

export interface PageEchatMobileProps {
  labels: ChatLabels;
  frameLabel: string;
  tabs: { id: EchatMobileTab; label: string }[];
  tab: EchatMobileTab;
  onTab: (tab: EchatMobileTab) => void;
  list: PageEchatState["list"];
  conversation: PageEchatState["conversation"];
  handlers: PageEchatState["handlers"];
}

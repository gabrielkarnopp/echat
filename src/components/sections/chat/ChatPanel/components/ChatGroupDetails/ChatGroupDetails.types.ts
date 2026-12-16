import type { ChatContact, ChatLabels, ChatMenuAction } from "../../ChatPanel.types";

export interface ChatGroupDetailsProps {
  labels: ChatLabels;
  contact: ChatContact;
  onClose: () => void;
  onSwitchPanel: (action: ChatMenuAction) => void;
}

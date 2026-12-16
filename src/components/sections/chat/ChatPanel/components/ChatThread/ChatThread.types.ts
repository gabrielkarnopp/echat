import type { ChatContact, ChatLabels, ChatMenuAction, ChatMessage } from "../../ChatPanel.types";

export interface ChatThreadProps {
  labels: ChatLabels;
  contact: ChatContact;
  /** Mensagem que originou a thread. */
  parent: ChatMessage;
  replies: ChatMessage[];
  onSend: (text: string, alsoSendToChannel: boolean) => void;
  onClose: () => void;
  onSwitchPanel: (action: ChatMenuAction) => void;
}

export interface ChatThreadItem {
  id: string;
  name: string;
  time: string;
  text: string;
  initials: string;
  color: string;
  textColor?: string;
}

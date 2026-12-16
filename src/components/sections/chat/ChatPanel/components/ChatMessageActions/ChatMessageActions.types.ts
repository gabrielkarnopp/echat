import type { ChatLabels } from "../../ChatPanel.types";

export interface ChatMessageActionsProps {
  labels: ChatLabels["messageActions"];
  isPinned: boolean;
  /** Reações do usuário nesta mensagem (as rápidas funcionam como liga/desliga). */
  reactions?: string[];
  isFavorite?: boolean;
  onTogglePin: () => void;
  onReply?: () => void;
  onThread?: () => void;
  onReact?: (emoji: string) => void;
  onToggleFavorite?: () => void;
}

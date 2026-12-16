import type { ReactNode } from "react";
import type { ChatLabels, ChatMessageReply } from "../../ChatPanel.types";

export interface ChatBubbleProps {
  /** "me" = balão azul; "other" = balão branco/cinza (Figma: chat blue/white). */
  author: "me" | "other";
  /** Figma state: default | pinned | mention (mention só existe no balão branco). */
  state?: "default" | "pinned" | "mention";
  /** Quando informado, o hover do balão exibe a caixa de ações. */
  actionLabels?: ChatLabels["messageActions"];
  onTogglePin?: () => void;
  /** Ícone de resposta da caixa de ações. */
  onReply?: () => void;
  /** Ícone de thread da caixa de ações. */
  onThread?: () => void;
  /** Mensagem citada, exibida acima do texto quando esta mensagem é uma resposta. */
  quote?: ChatMessageReply;
  /** Mensagem que menciona o usuário (balão amarelo; só no balão branco). */
  mention?: boolean;
  /** Texto "Respondendo a {nome}" exibido na citação. */
  quoteTitle?: string;
  /** Largura máxima do balão (padrão 75% da coluna). */
  maxWidth?: string;
  /** Rótulo "N respostas" exibido abaixo da mensagem quando ela tem thread; clicar abre a thread. */
  replyCountLabel?: string;
  highlighted?: boolean;
  messageId?: string;
  /** Horário da mensagem (ex.: "10h26") e o mesmo instante em ISO para o elemento <time>. */
  time?: string;
  dateTime?: string;
  /** Reações do usuário na mensagem, exibidas como chips abaixo do balão. */
  reactions?: string[];
  onReact?: (emoji: string) => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  children: ReactNode;
}

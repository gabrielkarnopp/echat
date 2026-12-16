import type { RefObject } from "react";
import type { ChatLabels, ChatMessageReply } from "../../../../ChatPanel.types";

export interface ChatComposerProps {
  labels: ChatLabels;
  draft: string;
  replyTo: ChatMessageReply | null;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  onDraft: (value: string) => void;
  onSend: () => void;
  onCancelReply: () => void;
  /** Quando informado, "Anexar arquivo" abre o seletor de arquivos e entrega os nomes escolhidos. */
  onAttach?: (fileNames: string[]) => void;
}

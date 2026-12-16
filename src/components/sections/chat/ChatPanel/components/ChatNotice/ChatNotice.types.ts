export interface ChatNoticeProps {
  open: boolean;
  message: string;
  undoLabel: string;
  onUndo: () => void;
  onClose: () => void;
  /** Afasta o aviso da borda inferior (ex.: acima da navegação do celular). */
  offsetBottom?: number;
}

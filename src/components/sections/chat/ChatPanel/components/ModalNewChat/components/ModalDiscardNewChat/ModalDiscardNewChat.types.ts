export interface ModalDiscardNewChatProps {
  open: boolean;
  title: string;
  question: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

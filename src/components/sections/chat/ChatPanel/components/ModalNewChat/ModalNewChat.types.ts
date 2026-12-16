export type NewChatKind = "direct" | "group" | "channel";

export interface NewChatUser {
  id: string;
  name: string;
  avatar: string;
  role: string;
  sector: string;
  online: boolean;
}

export interface NewChatPayload {
  kind: NewChatKind;
  users: NewChatUser[];
  context: string;
  name: string;
  description: string;
  isPublic: boolean;
}

export interface ModalNewChatProps {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: NewChatPayload) => void;
  /** Abre dentro de outro elemento (tela do celular) em vez do corpo da página. */
  container?: HTMLElement | null;
  /** Ocupa toda a área do container, em uma coluna. */
  compact?: boolean;
}

export interface NewChatUsersLabels {
  column: string;
  selectAll: string;
  selectUser: string;
  noUsers: string;
  online: string;
}

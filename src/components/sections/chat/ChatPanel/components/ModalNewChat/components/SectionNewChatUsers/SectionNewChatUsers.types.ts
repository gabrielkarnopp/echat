import type { NewChatUser, NewChatUsersLabels } from "../../ModalNewChat.types";

export interface SectionNewChatUsersProps {
  users: NewChatUser[];
  selectedIds: string[];
  multiple: boolean;
  allSelected: boolean;
  labels: NewChatUsersLabels;
  onToggle: (id: string) => void;
  onToggleAll: () => void;
  onConfirm: (id: string) => void;
}

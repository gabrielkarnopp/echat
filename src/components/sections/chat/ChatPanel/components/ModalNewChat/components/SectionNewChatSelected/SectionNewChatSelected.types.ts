import type { NewChatUser } from "../../ModalNewChat.types";

export interface SectionNewChatSelectedProps {
  users: NewChatUser[];
  removeLabel: string;
  listLabel: string;
  onRemove: (id: string) => void;
}

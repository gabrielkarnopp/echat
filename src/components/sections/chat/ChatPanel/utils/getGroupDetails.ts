import { CHAT_GROUP_DEFAULT } from "../configs/configChatPanel";
import { CHAT_GROUPS } from "../configs/configChatMock";
import type { ChatContact, ChatGroupDetails } from "../ChatPanel.types";

// Detalhes do grupo: os do próprio contato (criado pelo modal) vencem os mockados e o padrão.
export function getGroupDetails(contact: ChatContact): ChatGroupDetails {
  return contact.group ?? CHAT_GROUPS[contact.id] ?? CHAT_GROUP_DEFAULT;
}

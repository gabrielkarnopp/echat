import { CHAT_USER } from "../../../configs/configChatPanel";
import type { ChatContact, ChatMessage } from "../../../ChatPanel.types";
import type { ChatThreadItem } from "../ChatThread.types";

function formatTime(timestamp: number) {
  const date = new Date(timestamp);
  return `${String(date.getHours()).padStart(2, "0")}h${String(date.getMinutes()).padStart(2, "0")}`;
}

// Mensagem original + respostas, já com autor, avatar e horário para a lista da thread.
export function buildThreadItems(contact: ChatContact, messages: ChatMessage[]): ChatThreadItem[] {
  return messages.map((m) => {
    const author = m.author === "me" ? CHAT_USER : contact;
    return { id: m.id, name: author.name, time: formatTime(m.sentAt), text: m.text, initials: author.initials, color: author.color, textColor: author.textColor };
  });
}

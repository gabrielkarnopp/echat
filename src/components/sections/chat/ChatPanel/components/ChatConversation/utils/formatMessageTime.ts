// "10h26": horário da mensagem no padrão das demais telas do chat (mesmo formato de ChatContact.time).
export function formatMessageTime(timestamp: number): string {
  const date = new Date(timestamp);
  return `${String(date.getHours()).padStart(2, "0")}h${String(date.getMinutes()).padStart(2, "0")}`;
}

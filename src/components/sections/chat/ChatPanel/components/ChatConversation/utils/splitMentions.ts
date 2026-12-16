export interface MessagePart {
  text: string;
  mention: boolean;
}

// Separa o texto nos trechos que mencionam "@{userName}" para destacá-los.
export function splitMentions(text: string, userName: string): MessagePart[] {
  const token = `@${userName}`;
  const parts: MessagePart[] = [];
  let rest = text;
  while (rest.length > 0) {
    const index = rest.indexOf(token);
    if (index === -1) {
      parts.push({ text: rest, mention: false });
      break;
    }
    if (index > 0) parts.push({ text: rest.slice(0, index), mention: false });
    parts.push({ text: token, mention: true });
    rest = rest.slice(index + token.length);
  }
  return parts;
}

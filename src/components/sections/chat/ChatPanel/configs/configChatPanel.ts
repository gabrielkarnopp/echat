import type { ChatFilter, ChatGroupDetails, ChatProfile } from "../ChatPanel.types";

// Contatos, mensagens, tópicos, fixadas, favoritas e grupos mockados ficam em configChatMock.ts.

export const CHAT_FILTERS: ChatFilter[] = ["all", "unread", "mentions"];

// Medidas do Figma (px).
export const CHAT_WIDTH = { default: 413, expanded: 826, minimized: 325 } as const;
export const CHAT_HEIGHT = 869;
// Acima dessa largura (arrastando a borda esquerda) o chat mostra lista + conversa lado a lado.
export const CHAT_SPLIT_MIN_WIDTH = 760;
export const CHAT_MAX_WIDTH = 1200;
export const CHAT_VIEWPORT_MARGIN = 32;

export const CHAT_PROFILE_WIDTH = 405;

export const CHAT_PROFILE_DEFAULT: ChatProfile = {
  role: "user",
  username: "-",
  bio: "-",
  localTime: "-",
  lastLogin: "-",
  email: "-",
  createdAt: "-",
};

// Usuário logado (autor das mensagens enviadas ao fixá-las).
export const CHAT_USER: { name: string; initials: string; color: string; textColor?: string } = { name: "Davi Nascimento", initials: "DN", color: "#E9786B" };

// Detalhes padrão de grupo (frame "Detalhes do grupo"): usados por grupos sem entrada própria em CHAT_GROUPS.
export const CHAT_GROUP_DEFAULT: ChatGroupDetails = {
  context: "Operação Central",
  members: [
    { name: "Helena Furtado Pacheco", role: "owner" },
    { name: "Tatiane Cordeiro", role: "member" },
    { name: "Leandro Quintana Borges", role: "member" },
    { name: "Rodrigo Albuquerque Teles Maia", role: "member" },
    { name: "Davi Nascimento", role: "member", you: true },
    { name: "Murilo Dantas Veloso", role: "member" },
    { name: "Caio Mendonça Reis", role: "member" },
  ],
};

// Avatar dos membros e autores de mensagens em grupos (Figma).
export const CHAT_MEMBER_COLOR = "#FF9E5F";
export const CHAT_MEMBER_TEXT_COLOR = "#4A4A4A";

// Emojis do seletor do compositor.
export const CHAT_EMOJIS = ["😀", "😂", "😊", "😍", "😉", "🤔", "😅", "🙏", "👍", "👏", "🎉", "🔥", "✅", "❗", "❤️", "👀"];

// Protocolos mockados sugeridos ao digitar "#" no campo de texto.
export const CHAT_PROTOCOLS: { id: string; title: string }[] = [
  { id: "2025120701", title: "Falha de conexão - Cliente Prado" },
  { id: "2025120702", title: "Troca de plano - Fibra 500 Mega" },
  { id: "2025120703", title: "Segunda via de fatura" },
  { id: "2025120704", title: "Instalação agendada - Bairro Centro" },
  { id: "2025120705", title: "Lentidão na navegação" },
  { id: "2025120706", title: "Cancelamento de contrato" },
];

// Qual conjunto de conversas a lista mostra (navbar lateral: eChat / Arquivadas / Favoritos).
export type ChatListView = "all" | "archived" | "favorites";
export type ChatFilter = "all" | "unread" | "mentions";
export type ChatSidePanel = "profile" | "search" | "files" | "topics" | "pinned" | "thread";
export type ChatFileType = "all" | "images" | "documents" | "videos";
export type ChatMenuAction = "userData" | "topics" | "files" | "pinned";

export interface ChatContact {
  id: string;
  name: string;
  preview: string;
  time: string;
  initials: string;
  color: string;
  textColor?: string;
  online?: boolean;
  unread?: boolean;
  unreadCount?: number;
  mention?: boolean;
  /** Conversa fixada no topo da lista (ícone de pin). */
  pinned?: boolean;
  /** Conversa favoritada (ícone de estrela; aparece na tela Favoritos). */
  favorite?: boolean;
  /** Conversa arquivada (sai da lista principal e aparece na tela Arquivadas). */
  archived?: boolean;
  /** Conversa silenciada (menu de três pontos da lista). */
  muted?: boolean;
  kind: "direct" | "channel";
  /** Detalhes de grupo/canal criado pelo modal "Nova conversa" (membros, descrição, visibilidade). */
  group?: ChatGroupDetails;
}

export interface ChatTopic {
  id: string;
  contact: ChatContact;
  replies: number;
}

// Mensagem fixada: "contact" é o autor e "preview" o texto da mensagem.
export interface ChatPinnedMessage {
  id: string;
  messageId: string;
  contact: ChatContact;
}

export interface ChatProfile {
  role: string;
  username: string;
  bio: string;
  localTime: string;
  lastLogin: string;
  email: string;
  createdAt: string;
}

// Mensagem do chat do meio a ser destacada; "tick" permite repetir o foco na mesma mensagem.
export interface ChatMessageFocus {
  id: string;
  tick: number;
}

export interface ChatMessage {
  id: string;
  author: "me" | "other";
  text: string;
  sentAt: number;
  /** Autor da mensagem em conversas de grupo. */
  sender?: string;
  /** Mensagem que menciona o usuário (balão amarelo). */
  mention?: boolean;
  /** Mensagem citada quando esta é uma resposta. */
  replyTo?: ChatMessageReply;
}

export interface ChatGroupMember {
  name: string;
  role: "owner" | "member";
  you?: boolean;
}

export interface ChatGroupDetails {
  context: string;
  members: ChatGroupMember[];
  description?: string;
  isPublic?: boolean;
}

export interface ChatMessageReply {
  author: string;
  text: string;
}

export interface ChatLabels {
  logoAlt: string;
  search: string;
  newConversation: string;
  moreOptions: string;
  statusOnline: string;
  statusOffline: string;
  searchInConversation: string;
  menu: { title: string; userData: string; topics: string; files: string; pinned: string };
  changePanel: string;
  messageActions: { pin: string; unpin: string; label: string; addReaction: string; reply: string; thread: string; favorite: string; unfavorite: string; forward: string; react: string; comingSoon: string };
  groupDetails: { title: string; close: string; context: string; people: string; membersCount: string; owner: string; member: string; you: string };
  threadPanel: { title: string; close: string; alsoSendToChannel: string; replyCount: string; replyCountOne: string };
  composer: { sendHint: string; attach: string; format: string; emoji: string; mention: string; protocol: string; dictate: string; record: string; replyingTo: string; cancelReply: string; mentionList: string; protocolList: string; noMention: string; noProtocol: string; comingSoon: string; emojiList: string };
  filesPanel: {
    title: string;
    placeholder: string;
    close: string;
    empty: string;
    types: Record<ChatFileType, string>;
  };
  topicsPanel: { title: string; placeholder: string; close: string; empty: string; replies: string };
  pinnedPanel: { title: string; placeholder: string; close: string; empty: string };
  searchPanel: { title: string; placeholder: string; close: string; empty: string };
  profile: {
    title: string;
    close: string;
    role: string;
    username: string;
    bio: string;
    localTime: string;
    lastLogin: string;
    email: string;
    createdAt: string;
    empty: string;
  };
  filters: Record<ChatFilter, string>;
  listEmpty: string;
  listEmptyArchived: string;
  listEmptyFavorites: string;
  listItemMenu: { options: string; open: string; pin: string; unpin: string; markUnread: string; mute: string; unmute: string; archive: string; unarchive: string };
  listMenu: {
    density: string;
    densityOptions: Record<ChatListDensity, string>;
    listing: string;
    listingOptions: Record<ChatListing, string>;
  };
  draftPrefix: string;
  mePrefix: string;
  jumpToLatest: string;
  days: { today: string; yesterday: string };
  pinnedSection: string;
  directSection: string;
  channelsSection: string;
  back: string;
  empty: string;
  noConversationTitle: string;
  noConversationDescription: string;
  placeholder: string;
  send: string;
  openInNew: string;
  minimize: string;
  close: string;
  resize: string;
  expand: string;
  collapse: string;
  toolbar: Record<
    "bold" | "italic" | "underline" | "alignLeft" | "alignCenter" | "alignRight" | "justify" | "color" | "highlight" | "link",
    string
  >;
}

export interface ChatPanelProps {
  open: boolean;
  onClose: () => void;
  onOpenInNew: () => void;
}

// Opções do menu "Mais opções" da lista de conversas (Figma "Menu de opções").
export type ChatListDensity = "spacious" | "default" | "compact";
export type ChatListing = "channelsFirst" | "unreadFirst";

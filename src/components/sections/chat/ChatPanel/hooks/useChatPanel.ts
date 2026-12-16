"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useTranslations } from "next-intl";
import { formatMessageTime } from "../components/ChatConversation/utils/formatMessageTime";
import { getInitials } from "../components/ChatConversation/utils/getInitials";
import { normalizeText } from "../utils/normalizeText";
import type { NewChatPayload } from "../components/ModalNewChat/ModalNewChat.types";
import type { ChatContact, ChatFilter, ChatListView, ChatLabels, ChatMenuAction, ChatMessage, ChatMessageFocus, ChatMessageReply, ChatPinnedMessage, ChatSidePanel } from "../ChatPanel.types";
import {
  CHAT_CONTACTS,
  CHAT_FAVORITE_CONTACT_IDS,
  CHAT_FAVORITE_MESSAGE_IDS,
  CHAT_MESSAGES,
  CHAT_PINNED,
  CHAT_PINNED_CONTACT_IDS,
  CHAT_PROFILES,
  CHAT_TOPICS,
} from "../configs/configChatMock";
import {
  CHAT_FILTERS,
  CHAT_HEIGHT,
  CHAT_USER,
  CHAT_PROFILE_DEFAULT,
  CHAT_PROFILE_WIDTH,
  CHAT_MAX_WIDTH,
  CHAT_SPLIT_MIN_WIDTH,
  CHAT_VIEWPORT_MARGIN,
  CHAT_WIDTH,
} from "../configs/configChatPanel";

// "standalone": a página cheia (PageEchat) usa só o estado; o layout em coluna do painel flutuante não se aplica a ela.
export function useChatPanel({ standalone = false, view = "all" }: { standalone?: boolean; view?: ChatListView } = {}) {
  const t = useTranslations("chat");
  const [resizedWidth, setResizedWidth] = useState<number>(CHAT_WIDTH.default);
  const dragRef = useRef<{ startX: number; startWidth: number } | null>(null);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ChatFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isMinimized, setIsMinimized] = useState(false);
  // Rascunho por conversa: trocar de conversa não apaga o que estava sendo escrito.
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [viewportWidth, setViewportWidth] = useState(0);
  // Apenas uma coluna lateral (perfil, busca ou arquivos) fica aberta por vez.
  const [sidePanel, setSidePanel] = useState<ChatSidePanel | null>(null);
  const profileOpen = sidePanel === "profile";
  const searchOpen = sidePanel === "search";
  const filesOpen = sidePanel === "files";
  const topicsOpen = sidePanel === "topics";
  const pinnedOpen = sidePanel === "pinned";
  const threadOpen = sidePanel === "thread";
  // Mensagem cuja thread está aberta e respostas por mensagem.
  const [threadMessageId, setThreadMessageId] = useState<string | null>(null);
  const [threadReplies, setThreadReplies] = useState<Record<string, ChatMessage[]>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [pinnedByContact, setPinnedByContact] = useState<Record<string, ChatPinnedMessage[]>>(CHAT_PINNED);
  const [messageFocus, setMessageFocus] = useState<ChatMessageFocus | null>(null);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [messagesByContact, setMessagesByContact] = useState<Record<string, ChatMessage[]>>(CHAT_MESSAGES);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(CHAT_FAVORITE_MESSAGE_IDS);
  // Estado das conversas na lista (menu de três pontos do item): já vêm algumas favoritadas e fixadas.
  const [favoriteContactIds, setFavoriteContactIds] = useState<string[]>(CHAT_FAVORITE_CONTACT_IDS);
  const [pinnedContactIds, setPinnedContactIds] = useState<string[]>(CHAT_PINNED_CONTACT_IDS);
  const [archivedContactIds, setArchivedContactIds] = useState<string[]>([]);
  const [mutedContactIds, setMutedContactIds] = useState<string[]>([]);
  // "Marcar como não lida" no menu do item: a conversa volta a aparecer com badge até ser aberta de novo.
  const [markedUnreadIds, setMarkedUnreadIds] = useState<string[]>([]);
  const [reactionsByMessage, setReactionsByMessage] = useState<Record<string, string[]>>({});
  // Última mensagem enviada por conversa: atualiza prévia, horário e ordem da lista.
  const [activityByContact, setActivityByContact] = useState<Record<string, { preview: string; time: string; at: number }>>({});
  // Aviso com "Desfazer" após arquivar ou silenciar uma conversa.
  const [notice, setNotice] = useState<{ message: string; undo: () => void } | null>(null);
  const [newChatOpen, setNewChatOpen] = useState(false);
  // Conversas criadas pelo modal "Nova conversa"; aparecem antes das mockadas.
  const [createdContacts, setCreatedContacts] = useState<ChatContact[]>([]);
  const allContacts = useMemo(() => [...createdContacts, ...CHAT_CONTACTS], [createdContacts]);

  useEffect(() => {
    const update = () => setViewportWidth(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const labels: ChatLabels = {
    logoAlt: t("logoAlt"),
    search: t("search"),
    newConversation: t("newConversation"),
    moreOptions: t("moreOptions"),
    statusOnline: t("statusOnline"),
    statusOffline: t("statusOffline"),
    searchInConversation: t("searchInConversation"),
    changePanel: t("changePanel"),
    messageActions: {
      pin: t("messageActions.pin"),
      unpin: t("messageActions.unpin"),
      label: t("messageActions.label"),
      addReaction: t("messageActions.addReaction"),
      reply: t("messageActions.reply"),
      thread: t("messageActions.thread"),
      favorite: t("messageActions.favorite"),
      unfavorite: t("messageActions.unfavorite"),
      forward: t("messageActions.forward"),
      react: t("messageActions.react", { emoji: "{emoji}" }),
      comingSoon: t("messageActions.comingSoon"),
    },
    groupDetails: {
      title: t("groupDetails.title"),
      close: t("groupDetails.close"),
      context: t("groupDetails.context"),
      // Templates com {count}: o número vem dos membros do grupo.
      people: t.raw("groupDetails.people") as string,
      membersCount: t.raw("groupDetails.membersCount") as string,
      owner: t("groupDetails.owner"),
      member: t("groupDetails.member"),
      you: t("groupDetails.you"),
    },
    threadPanel: {
      title: t("threadPanel.title"),
      close: t("threadPanel.close"),
      alsoSendToChannel: t("threadPanel.alsoSendToChannel"),
      replyCount: t.raw("threadPanel.replyCount") as string,
      replyCountOne: t("threadPanel.replyCountOne"),
    },
    composer: {
      sendHint: t("composer.sendHint"),
      attach: t("composer.attach"),
      format: t("composer.format"),
      emoji: t("composer.emoji"),
      mention: t("composer.mention"),
      protocol: t("composer.protocol"),
      dictate: t("composer.dictate"),
      record: t("composer.record"),
      // Mantém o placeholder {name}: o componente o preenche com o autor citado.
      replyingTo: t.raw("composer.replyingTo") as string,
      cancelReply: t("composer.cancelReply"),
      mentionList: t("composer.mentionList"),
      protocolList: t("composer.protocolList"),
      noMention: t("composer.noMention"),
      noProtocol: t("composer.noProtocol"),
      comingSoon: t("composer.comingSoon"),
      emojiList: t("composer.emojiList"),
    },
    menu: {
      title: t("menu.title"),
      userData: t("menu.userData"),
      topics: t("menu.topics"),
      files: t("menu.files"),
      pinned: t("menu.pinned"),
    },
    filesPanel: {
      title: t("filesPanel.title"),
      placeholder: t("filesPanel.placeholder"),
      close: t("filesPanel.close"),
      empty: t("filesPanel.empty"),
      types: {
        all: t("filesPanel.types.all"),
        images: t("filesPanel.types.images"),
        documents: t("filesPanel.types.documents"),
        videos: t("filesPanel.types.videos"),
      },
    },
    topicsPanel: {
      title: t("topicsPanel.title"),
      placeholder: t("topicsPanel.placeholder"),
      close: t("topicsPanel.close"),
      empty: t("topicsPanel.empty"),
      // Template com {count}; o número é aplicado por item.
      replies: t.raw("topicsPanel.replies") as string,
    },
    pinnedPanel: {
      title: t("pinnedPanel.title"),
      placeholder: t("pinnedPanel.placeholder"),
      close: t("pinnedPanel.close"),
      empty: t("pinnedPanel.empty"),
    },
    searchPanel: {
      title: t("searchPanel.title"),
      placeholder: t("searchPanel.placeholder"),
      close: t("searchPanel.close"),
      empty: t("searchPanel.empty"),
    },
    profile: {
      title: t("profile.title"),
      close: t("profile.close"),
      role: t("profile.role"),
      username: t("profile.username"),
      bio: t("profile.bio"),
      localTime: t("profile.localTime"),
      lastLogin: t("profile.lastLogin"),
      email: t("profile.email"),
      createdAt: t("profile.createdAt"),
      empty: t("profile.empty"),
    },
    filters: { all: t("filters.all"), unread: t("filters.unread"), mentions: t("filters.mentions") },
    listEmpty: t("listEmpty"),
    listEmptyArchived: t("listEmptyArchived"),
    listEmptyFavorites: t("listEmptyFavorites"),
    listItemMenu: {
      options: t("listItemMenu.options"),
      pin: t("listItemMenu.pin"),
      unpin: t("listItemMenu.unpin"),
      open: t("listItemMenu.open"),
      markUnread: t("listItemMenu.markUnread"),
      mute: t("listItemMenu.mute"),
      unmute: t("listItemMenu.unmute"),
      archive: t("listItemMenu.archive"),
      unarchive: t("listItemMenu.unarchive"),
    },
    listMenu: {
      density: t("listMenu.density"),
      densityOptions: { spacious: t("listMenu.densityOptions.spacious"), default: t("listMenu.densityOptions.default"), compact: t("listMenu.densityOptions.compact") },
      listing: t("listMenu.listing"),
      listingOptions: { channelsFirst: t("listMenu.listingOptions.channelsFirst"), unreadFirst: t("listMenu.listingOptions.unreadFirst") },
    },
    draftPrefix: t("draftPrefix"),
    mePrefix: t("mePrefix"),
    jumpToLatest: t("jumpToLatest"),
    days: { today: t("days.today"), yesterday: t("days.yesterday") },
    pinnedSection: t("sections.pinned"),
    directSection: t("sections.direct"),
    channelsSection: t("sections.channels"),
    back: t("back"),
    empty: t("empty"),
    noConversationTitle: t("noConversationTitle"),
    noConversationDescription: t("noConversationDescription"),
    placeholder: t("placeholder"),
    send: t("send"),
    openInNew: t("openInNew"),
    minimize: t("minimize"),
    close: t("close"),
    resize: t("resize"),
    expand: t("expand"),
    collapse: t("collapse"),
    toolbar: {
      bold: t("toolbar.bold"),
      italic: t("toolbar.italic"),
      underline: t("toolbar.underline"),
      alignLeft: t("toolbar.alignLeft"),
      alignCenter: t("toolbar.alignCenter"),
      alignRight: t("toolbar.alignRight"),
      justify: t("toolbar.justify"),
      color: t("toolbar.color"),
      highlight: t("toolbar.highlight"),
      link: t("toolbar.link"),
    },
  };

  const contacts = useMemo(() => {
    const term = normalizeText(query.trim());
    // Conversas já abertas deixam de ter notificações.
    const merged = allContacts.map((c) => {
      let next: ChatContact = readIds.includes(c.id) ? { ...c, unread: false, unreadCount: undefined } : markedUnreadIds.includes(c.id) ? { ...c, unread: true, unreadCount: c.unreadCount ?? 1 } : c;
      next = { ...next, favorite: favoriteContactIds.includes(c.id), pinned: pinnedContactIds.includes(c.id), archived: archivedContactIds.includes(c.id), muted: mutedContactIds.includes(c.id) };
      const activity = activityByContact[c.id];
      if (activity) next = { ...next, preview: activity.preview, time: activity.time };
      // Conversa com texto digitado e não aberta mostra o rascunho na prévia.
      const draftText = drafts[c.id]?.trim();
      if (draftText && c.id !== selectedId) next = { ...next, preview: `${labels.draftPrefix} ${draftText}` };
      return next;
    });
    // Quem recebeu mensagem enviada agora sobe para o topo; as demais mantêm a ordem.
    merged.sort((a, b) => (activityByContact[b.id]?.at ?? 0) - (activityByContact[a.id]?.at ?? 0));
    // Fixadas ficam no topo (ordenação estável).
    merged.sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
    return merged.filter((c) => {
      if (view === "all" && c.archived) return false;
      if (view === "archived" && !c.archived) return false;
      if (view === "favorites" && (!c.favorite || c.archived)) return false;
      // A busca olha nome, prévia e o texto das mensagens da conversa.
      if (term && !normalizeText(`${c.name} ${c.preview}`).includes(term) && !(messagesByContact[c.id] ?? []).some((m) => normalizeText(m.text).includes(term))) return false;
      if (filter === "unread") return Boolean(c.unread);
      if (filter === "mentions") return Boolean(c.mention);
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allContacts, messagesByContact, query, filter, view, readIds, favoriteContactIds, pinnedContactIds, archivedContactIds, mutedContactIds, markedUnreadIds, activityByContact, drafts, selectedId, labels.draftPrefix]);

  // Total de não lidas (ignora filtro/busca), usado no badge da barra lateral.
  const unreadTotal = CHAT_CONTACTS.reduce((sum, c) => (readIds.includes(c.id) ? sum : sum + (c.unreadCount ?? (markedUnreadIds.includes(c.id) ? 1 : 0))), 0);

  const selected: ChatContact | null = allContacts.find((c) => c.id === selectedId) ?? null;
  const messages = selected ? (messagesByContact[selected.id] ?? []) : [];
  const pinnedMessages = selected ? (pinnedByContact[selected.id] ?? []) : [];

  // Largura do Figma: Default 413 / expandido (lista + conversa, via arraste) / minimizado 325.
  // Só vira lista + conversa quando o usuário arrasta a borda até a largura mínima do split.
  const isWide = !isMinimized && resizedWidth >= CHAT_SPLIT_MIN_WIDTH;
  // A coluna de perfil é adicional: o painel cresce em vez de comprimir a conversa.
  // No painel flutuante estreito a coluna lateral ocupa o lugar da conversa ("stacked"); no largo ela é somada à largura,
  // ou fica sobre a conversa ("sideOverlay") quando a janela não comporta mais 405px.
  const stacked = !standalone && !isMinimized && !isWide;
  const showProfile = profileOpen && Boolean(selected);
  const showSearch = searchOpen && Boolean(selected);
  const showFiles = filesOpen && Boolean(selected);
  const showTopics = topicsOpen && Boolean(selected);
  const showPinned = pinnedOpen && Boolean(selected);
  const threadParent = messages.find((m) => m.id === threadMessageId) ?? null;
  const showThread = threadOpen && Boolean(selected) && Boolean(threadParent);
  const showSidePanel = showProfile || showSearch || showFiles || showTopics || showPinned || showThread;
  const sideOverlay = !standalone && isWide && viewportWidth > 0 && resizedWidth + CHAT_PROFILE_WIDTH > viewportWidth - CHAT_VIEWPORT_MARGIN;
  const width = isMinimized ? CHAT_WIDTH.minimized : resizedWidth + (showSidePanel && !stacked && !sideOverlay ? CHAT_PROFILE_WIDTH : 0);
  const showList = !selected || isWide;
  const showConversation = Boolean(selected) && !(stacked && showSidePanel);
  const draft = selected ? (drafts[selected.id] ?? "") : "";

  function handleResizeStart(event: PointerEvent<HTMLElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { startX: event.clientX, startWidth: resizedWidth };
  }

  function handleResizeMove(event: PointerEvent<HTMLElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const max = Math.min(CHAT_MAX_WIDTH, window.innerWidth - CHAT_VIEWPORT_MARGIN);
    // O painel é ancorado à direita: arrastar para a esquerda aumenta a largura.
    const next = drag.startWidth + (drag.startX - event.clientX);
    setResizedWidth(Math.max(CHAT_WIDTH.default, Math.min(max, next)));
  }

  function handleResizeEnd(event: PointerEvent<HTMLElement>) {
    dragRef.current = null;
    event.currentTarget.releasePointerCapture(event.pointerId);
  }

  // Botão do cabeçalho: alterna entre o painel estreito e o lado a lado (lista + conversa).
  function handleToggleExpand() {
    const max = Math.min(CHAT_MAX_WIDTH, window.innerWidth - CHAT_VIEWPORT_MARGIN);
    setResizedWidth(isWide ? CHAT_WIDTH.default : Math.max(CHAT_WIDTH.default, Math.min(max, CHAT_WIDTH.expanded)));
  }

  // Alça de largura acessível pelo teclado: setas ajustam em passos; Home/End vão aos extremos.
  function handleResizeKey(event: KeyboardEvent<HTMLElement>) {
    const max = Math.min(CHAT_MAX_WIDTH, window.innerWidth - CHAT_VIEWPORT_MARGIN);
    const step = event.shiftKey ? 96 : 24;
    let next: number | null = null;
    if (event.key === "ArrowLeft") next = resizedWidth + step;
    if (event.key === "ArrowRight") next = resizedWidth - step;
    if (event.key === "Home") next = CHAT_WIDTH.default;
    if (event.key === "End") next = max;
    if (next === null) return;
    event.preventDefault();
    setResizedWidth(Math.max(CHAT_WIDTH.default, Math.min(max, next)));
  }

  // Arquivar e silenciar avisam o que aconteceu e permitem desfazer.
  function handleToggleContactArchive(id: string) {
    const wasArchived = archivedContactIds.includes(id);
    toggleId(setArchivedContactIds, id);
    setNotice({ message: t(wasArchived ? "notice.unarchived" : "notice.archived"), undo: () => toggleId(setArchivedContactIds, id) });
  }

  function handleToggleContactMute(id: string) {
    const wasMuted = mutedContactIds.includes(id);
    toggleId(setMutedContactIds, id);
    setNotice({ message: t(wasMuted ? "notice.unmuted" : "notice.muted"), undo: () => toggleId(setMutedContactIds, id) });
  }

  // Fixa ou desafixa uma mensagem da conversa aberta.
  function handleTogglePin(messageId: string) {
    if (!selected) return;
    const contactId = selected.id;
    setPinnedByContact((prev) => {
      const current = prev[contactId] ?? [];
      if (current.some((p) => p.messageId === messageId)) {
        return { ...prev, [contactId]: current.filter((p) => p.messageId !== messageId) };
      }
      const message = messages.find((m) => m.id === messageId);
      if (!message) return prev;
      const author = message.author === "me" ? CHAT_USER : selected;
      const date = new Date(message.sentAt);
      const time = `${String(date.getHours()).padStart(2, "0")}h${String(date.getMinutes()).padStart(2, "0")}`;
      const entry: ChatPinnedMessage = {
        id: `fix-${message.id}`,
        messageId: message.id,
        contact: { id: message.id, name: author.name, preview: message.text, time, initials: author.initials, color: author.color, textColor: author.textColor, kind: "channel" },
      };
      return { ...prev, [contactId]: [...current, entry] };
    });
  }

  function handleSelect(id: string) {
    setSelectedId(id);
    setMessageFocus(null);
    setSidePanel(null);
    setSearchQuery("");
    setReadIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  function handleDraft(value: string) {
    if (!selected) return;
    const contactId = selected.id;
    setDrafts((prev) => ({ ...prev, [contactId]: value }));
  }

  function handleMarkAllRead() {
    setReadIds(allContacts.map((c) => c.id));
  }

  function toggleId(setter: (fn: (prev: string[]) => string[]) => void, id: string) {
    setter((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function handleToggleFavorite(messageId: string) {
    setFavoriteIds((prev) => (prev.includes(messageId) ? prev.filter((id) => id !== messageId) : [...prev, messageId]));
  }

  // Reação rápida liga e desliga a reação do usuário na mensagem.
  function handleReact(messageId: string, emoji: string) {
    setReactionsByMessage((prev) => {
      const current = prev[messageId] ?? [];
      return { ...prev, [messageId]: current.includes(emoji) ? current.filter((e) => e !== emoji) : [...current, emoji] };
    });
  }

  // Mensagem enviada: entra na conversa e leva prévia, horário e posição da lista junto.
  function appendMessage(contactId: string, message: ChatMessage) {
    setMessagesByContact((prev) => ({ ...prev, [contactId]: [...(prev[contactId] ?? []), message] }));
    setActivityByContact((prev) => ({ ...prev, [contactId]: { preview: `${t("mePrefix")} ${message.text}`, time: formatMessageTime(message.sentAt), at: message.sentAt } }));
  }

  // Fixadas e pesquisa: destaca a mensagem na conversa. No modo estreito a coluna sai da frente para a conversa aparecer.
  function handleFocusMessage(messageId: string) {
    setMessageFocus((prev) => ({ id: messageId, tick: (prev?.tick ?? 0) + 1 }));
    if (stacked) setSidePanel(null);
  }

  // Conversa direta abre o contato existente (ou cria um); grupo e canal viram um novo canal na lista.
  function handleCreateConversation(payload: NewChatPayload) {
    const isDirect = payload.kind === "direct";
    const name = isDirect ? payload.users[0].name : payload.name;
    const existing = isDirect ? allContacts.find((c) => c.kind === "direct" && c.name === name) : undefined;
    setNewChatOpen(false);
    if (existing) return handleSelect(existing.id);
    const now = new Date();
    const contact: ChatContact = {
      id: `new-${crypto.randomUUID()}`,
      name,
      preview: isDirect ? "" : payload.description,
      time: `${String(now.getHours()).padStart(2, "0")}h${String(now.getMinutes()).padStart(2, "0")}`,
      initials: getInitials(name),
      color: isDirect ? "#355371" : "#E9786B",
      kind: isDirect ? "direct" : "channel",
      // Grupo/canal guarda quem foi escolhido: o criador entra como dono e os demais como membros.
      ...(isDirect
        ? {}
        : {
            group: {
              context: payload.context,
              description: payload.description,
              isPublic: payload.isPublic,
              members: [{ name: CHAT_USER.name, role: "owner" as const, you: true }, ...payload.users.map((u) => ({ name: u.name, role: "member" as const }))],
            },
          }),
    };
    setCreatedContacts((prev) => [contact, ...prev]);
    handleSelect(contact.id);
  }

  function handleBack() {
    setSelectedId(null);
    setMessageFocus(null);
    setSidePanel(null);
    setSearchQuery("");
  }

  // Troca a coluna da direita pela opção escolhida no menu. "Tópicos" e "Mensagens fixadas" ainda não têm tela.
  function handleSwitchPanel(action: ChatMenuAction) {
    if (action === "userData") setSidePanel("profile");
    if (action === "files") setSidePanel("files");
    if (action === "topics") setSidePanel("topics");
    if (action === "pinned") setSidePanel("pinned");
    setSearchQuery("");
  }

  // Ícone de thread da barra flutuante: abre a coluna de thread da mensagem.
  function handleOpenThread(messageId: string) {
    setThreadMessageId(messageId);
    setSidePanel("thread");
    setSearchQuery("");
  }

  function handleCloseThread() {
    setSidePanel(null);
    setThreadMessageId(null);
  }

  // "alsoSendToChannel" publica a resposta também na conversa principal.
  function handleSendThread(text: string, alsoSendToChannel: boolean) {
    if (!selected || !threadMessageId) return;
    const reply: ChatMessage = { id: crypto.randomUUID(), author: "me", text, sentAt: Date.now() };
    setThreadReplies((prev) => ({ ...prev, [threadMessageId]: [...(prev[threadMessageId] ?? []), reply] }));
    if (alsoSendToChannel) appendMessage(selected.id, { ...reply, id: crypto.randomUUID() });
  }

  function handleToggleMinimize() {
    setIsMinimized((v) => !v);
  }

  function handleSend(replyTo?: ChatMessageReply) {
    const text = draft.trim();
    if (!text || !selected) return;
    const message: ChatMessage = { id: crypto.randomUUID(), author: "me", text, sentAt: Date.now(), ...(replyTo ? { replyTo } : {}) };
    appendMessage(selected.id, message);
    handleDraft("");
  }

  // Anexo: cada arquivo escolhido vira uma mensagem com o nome do arquivo (o protótipo não envia o conteúdo).
  function handleAttach(fileNames: string[]) {
    if (!selected) return;
    const base = Date.now();
    fileNames.forEach((name, i) => appendMessage(selected.id, { id: crypto.randomUUID(), author: "me", text: `📎 ${name}`, sentAt: base + i }));
  }

  // Em grupo/canal o item do menu que abre os detalhes se chama "Dados da conversa".
  const menuLabels: ChatLabels = selected?.kind === "channel" ? { ...labels, menu: { ...labels.menu, userData: t("menu.conversationData") } } : labels;

  return {
    labels: menuLabels,
    layout: { width, height: CHAT_HEIGHT, isMinimized, isWide, resizedWidth, minWidth: CHAT_WIDTH.default, stacked, sideOverlay, newChatOpen, showList, showConversation, showProfile, showSearch, showFiles, showTopics, showPinned, showThread },
    list: { query, filter, filters: CHAT_FILTERS, contacts, selectedId, unreadTotal, view },
    conversation: {
      selected,
      messages,
      profileOpen,
      searchOpen,
      filesOpen,
      topicsOpen,
      pinnedOpen,
      threadOpen,
      threadParent,
      // Quantidade de respostas por mensagem, exibida abaixo dela na conversa.
      threadCounts: Object.fromEntries(Object.entries(threadReplies).map(([id, list]) => [id, list.length])) as Record<string, number>,
      threadReplies: threadMessageId ? (threadReplies[threadMessageId] ?? []) : [],
      searchQuery,
      messageFocus,
      pinnedIds: pinnedMessages.map((p) => p.messageId),
      favoriteIds,
      reactions: reactionsByMessage,
      pinned: pinnedMessages,
      topics: selected ? (CHAT_TOPICS[selected.id] ?? []) : [],
      searchResults: messages.filter((m) => searchQuery.trim() && normalizeText(m.text).includes(normalizeText(searchQuery.trim()))),
      draft,
      profile: selected ? (CHAT_PROFILES[selected.id] ?? CHAT_PROFILE_DEFAULT) : CHAT_PROFILE_DEFAULT,
    },
    handlers: {
      handleQuery: setQuery,
      handleFilter: setFilter,
      handleDraft,
      handleMarkAllRead,
      handleToggleFavorite,
      handleToggleContactPin: (id: string) => toggleId(setPinnedContactIds, id),
      handleToggleContactMute,
      handleMarkContactUnread: (id: string) => {
        setReadIds((prev) => prev.filter((x) => x !== id));
        setMarkedUnreadIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      },
      handleToggleContactArchive,
      handleReact,
      handleAttach,
      handleSelectSearchResult: handleFocusMessage,
      handleSelect,
      handleOpenNewChat: () => setNewChatOpen(true),
      handleCloseNewChat: () => setNewChatOpen(false),
      handleCreateConversation,
      handleBack,
      handleOpenProfile: () => setSidePanel("profile"),
      handleOpenSearch: () => setSidePanel("search"),
      handleOpenFiles: () => setSidePanel("files"),
      handleOpenTopics: () => setSidePanel("topics"),
      handleOpenPinned: () => setSidePanel("pinned"),
      handleClosePinned: () => {
        setSidePanel(null);
        setMessageFocus(null);
      },
      handleTogglePin,
      handleOpenThread,
      handleCloseThread,
      handleSendThread,
      handleSelectPinned: handleFocusMessage,
      handleCloseTopics: () => setSidePanel(null),
      handleCloseSearch: () => {
        setSidePanel(null);
        setSearchQuery("");
      },
      handleSearchQuery: setSearchQuery,
      handleCloseProfile: () => setSidePanel(null),
      handleCloseFiles: () => setSidePanel(null),
      handleSwitchPanel,
      handleToggleMinimize,
      handleSend,
      handleResizeStart,
      handleResizeMove,
      handleResizeEnd,
      handleResizeKey,
      handleToggleExpand,
    },
    feedback: {
      message: notice?.message ?? "",
      open: Boolean(notice),
      undoLabel: t("notice.undo"),
      onUndo: () => {
        notice?.undo();
        setNotice(null);
      },
      onClose: () => setNotice(null),
    },
  };
}

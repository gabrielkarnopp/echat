"use client";

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { CHAT_USER } from "../../../configs/configChatPanel";
import { getGroupDetails } from "../../../utils/getGroupDetails";
import type { ChatContact, ChatLabels, ChatMenuAction, ChatMessage, ChatMessageFocus, ChatMessageReply } from "../../../ChatPanel.types";

// Distância do fim (px) até a qual a pessoa ainda é considerada "acompanhando" a conversa.
const NEAR_BOTTOM_PX = 48;

interface UseChatConversationParams {
  labels: ChatLabels;
  contact: ChatContact;
  messages: ChatMessage[];
  onOpenProfile: () => void;
  onOpenFiles: () => void;
  onOpenTopics: () => void;
  onOpenPinned: () => void;
  onSend: (replyTo?: ChatMessageReply) => void;
  messageFocus?: ChatMessageFocus | null;
}

export function useChatConversation({ labels, contact, messages, onOpenProfile, onOpenFiles, onOpenTopics, onOpenPinned, onSend, messageFocus = null }: UseChatConversationParams) {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [replyTo, setReplyTo] = useState<ChatMessageReply | null>(null);
  // Chegou mensagem enquanto a pessoa lia o histórico: mostra o botão "Ir para a última mensagem".
  const [hasUnseenMessage, setHasUnseenMessage] = useState(false);
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const followingRef = useRef(true);
  const countRef = useRef(messages.length);

  function scrollToBottom() {
    const area = messagesRef.current;
    if (area) area.scrollTop = area.scrollHeight;
    followingRef.current = true;
    setHasUnseenMessage(false);
  }

  // Ao abrir (ou trocar de) conversa, começa na última mensagem.
  useLayoutEffect(() => {
    countRef.current = messages.length;
    scrollToBottom();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contact.id]);

  // Mensagem nova: desce se for minha ou se a pessoa já estava no fim; senão avisa com o botão.
  useEffect(() => {
    const previous = countRef.current;
    countRef.current = messages.length;
    if (messages.length <= previous) return;
    if (messages[messages.length - 1].author === "me" || followingRef.current) scrollToBottom();
    else setHasUnseenMessage(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  function handleScroll() {
    const area = messagesRef.current;
    if (!area) return;
    followingRef.current = area.scrollHeight - area.scrollTop - area.clientHeight <= NEAR_BOTTOM_PX;
    if (followingRef.current) setHasUnseenMessage(false);
  }

  // Rola até a mensagem escolhida na coluna de fixadas ou na pesquisa.
  useEffect(() => {
    if (!messageFocus) return;
    const target = messagesRef.current?.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(messageFocus.id)}"]`);
    target?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [messageFocus]);

  // A resposta em andamento pertence à conversa aberta.
  useEffect(() => {
    setReplyTo(null);
  }, [contact.id]);

  function handleOpenMenu(event: MouseEvent<HTMLElement>) {
    setMenuAnchor(event.currentTarget);
  }

  function handleCloseMenu() {
    setMenuAnchor(null);
  }

  function handleMenuAction(action: ChatMenuAction) {
    setMenuAnchor(null);
    if (action === "userData") onOpenProfile();
    if (action === "files") onOpenFiles();
    if (action === "topics") onOpenTopics();
    if (action === "pinned") onOpenPinned();
  }

  // Ícone de resposta da barra flutuante: cita a mensagem no composer e foca o campo.
  // Em grupo a citação é da pessoa que escreveu (sender), não do grupo.
  function handleReply(messageId: string) {
    const message = messages.find((m) => m.id === messageId);
    if (!message) return;
    setReplyTo({ author: message.author === "me" ? CHAT_USER.name : (message.sender ?? contact.name), text: message.text });
    inputRef.current?.focus();
  }

  function handleCancelReply() {
    setReplyTo(null);
  }

  function handleSend() {
    onSend(replyTo ?? undefined);
    setReplyTo(null);
  }

  // Grupo (canal): cabeçalho com "N membros" e avatar com a inicial, sem ponto de presença; direta: status online/offline.
  const isGroup = contact.kind === "channel";
  const memberCount = getGroupDetails(contact).members.length;
  const header = {
    initials: isGroup ? contact.name.trim().charAt(0).toUpperCase() : contact.initials,
    online: isGroup ? false : contact.online,
    subtitle: isGroup ? labels.groupDetails.membersCount.replace("{count}", String(memberCount)) : contact.online ? labels.statusOnline : labels.statusOffline,
  };

  return {
    isGroup,
    header,
    menuAnchor,
    messagesRef,
    inputRef,
    replyTo,
    hasUnseenMessage,
    handlers: { handleOpenMenu, handleCloseMenu, handleMenuAction, handleReply, handleCancelReply, handleSend, handleScroll, handleJumpToLatest: scrollToBottom },
  };
}

"use client";

import { useState, type ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import { NEW_CHAT_CONTEXTS, NEW_CHAT_KINDS, NEW_CHAT_PAGE_SIZE, NEW_CHAT_SECTORS, NEW_CHAT_USERS } from "../configs/configModalNewChat";
import type { ModalNewChatProps, NewChatKind } from "../ModalNewChat.types";

export function useModalNewChat({ onClose, onCreate }: Pick<ModalNewChatProps, "onClose" | "onCreate">) {
  const t = useTranslations("chat.newChat");
  const [kind, setKind] = useState<NewChatKind>("direct");
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [context, setContext] = useState(NEW_CHAT_CONTEXTS[0]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [isConfirmingDiscard, setIsConfirmingDiscard] = useState(false);

  const isDirect = kind === "direct";
  const term = query.trim().toLowerCase();
  const filtered = NEW_CHAT_USERS.filter((u) => (!term || u.name.toLowerCase().includes(term)) && (!sector || u.sector === sector));
  // As três abas paginam a lista (8 por página); a seleção vale entre páginas.
  const pageCount = Math.max(1, Math.ceil(filtered.length / NEW_CHAT_PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const from = filtered.length === 0 ? 0 : currentPage * NEW_CHAT_PAGE_SIZE + 1;
  const to = Math.min(filtered.length, (currentPage + 1) * NEW_CHAT_PAGE_SIZE);
  const users = filtered.slice(currentPage * NEW_CHAT_PAGE_SIZE, to);
  const selectedUsers = NEW_CHAT_USERS.filter((u) => selectedIds.includes(u.id));
  const allSelected = users.length > 0 && users.every((u) => selectedIds.includes(u.id));
  const hasName = name.trim().length > 0;
  const canSubmit = selectedIds.length > 0 && (isDirect || hasName);
  const isDirty = hasName || description.trim().length > 0 || selectedIds.length > 0;

  // Diz o que falta para liberar o botão (ligado a ele por aria-describedby).
  let hint = "";
  if (!canSubmit) hint = isDirect ? t("hint.pickPerson") : !hasName ? t("hint.name") : t("hint.pickMembers");

  function reset() {
    setKind("direct");
    setQuery("");
    setSector("");
    setSelectedIds([]);
    setPage(0);
    setContext(NEW_CHAT_CONTEXTS[0]);
    setName("");
    setDescription("");
    setIsPublic(false);
    setIsConfirmingDiscard(false);
  }

  function submit(ids: string[]) {
    onCreate({
      kind,
      users: NEW_CHAT_USERS.filter((u) => ids.includes(u.id)),
      context,
      name: name.trim(),
      description: description.trim(),
      isPublic: kind === "channel" && isPublic,
    });
  }

  function handleKind(_: unknown, value: NewChatKind) {
    // Grupo e canal compartilham a seleção; a conversa direta aceita só uma pessoa, então começa limpa.
    if (value === "direct" || isDirect) setSelectedIds([]);
    setKind(value);
    setPage(0);
  }

  function handleQuery(value: string) {
    setQuery(value);
    setPage(0);
  }

  function handleSector(value: string) {
    setSector(value);
    setPage(0);
  }

  function handleToggleUser(id: string) {
    // Conversa direta aceita uma única pessoa; grupo e canal, várias.
    if (isDirect) return setSelectedIds([id]);
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function handleToggleAll() {
    // "Selecionar todos" vale para as linhas da página atual.
    const ids = users.map((u) => u.id);
    setSelectedIds((prev) => (allSelected ? prev.filter((id) => !ids.includes(id)) : Array.from(new Set([...prev, ...ids]))));
  }

  function handleSubmit() {
    if (canSubmit) submit(selectedIds);
  }

  // Duplo clique ou Enter numa pessoa já escolhida inicia a conversa direta.
  function handleConfirmUser(id: string) {
    if (isDirect) submit([id]);
  }

  // Enter na busca da conversa direta: confirma a escolha ou, havendo um único resultado, essa pessoa.
  function handleSearchEnter() {
    if (!isDirect) return;
    if (selectedIds.length > 0) return submit(selectedIds);
    if (filtered.length === 1) submit([filtered[0].id]);
  }

  // Esc, clique fora e Cancelar abrem o modal de confirmação quando há algo preenchido.
  function handleClose() {
    if (isDirty) return setIsConfirmingDiscard(true);
    onClose();
  }

  return {
    labels: {
      title: t("title"),
      close: t("close"),
      tabs: NEW_CHAT_KINDS.map((value) => ({ value, label: t(`tabs.${value}`) })),
      searchUsers: t("searchUsers"),
      users: { column: t("peopleColumn"), selectAll: t("selectAll"), selectUser: t("selectUser", { name: "{name}" }), noUsers: t("noUsers"), online: t("online") },
      allSectors: t("allSectors"),
      sectorFilter: t("sectorFilter"),
      removeUser: t("removeUser", { name: "{name}" }),
      selectedList: t("selectedList", { count: selectedUsers.length }),
      where: t("where"),
      nameLabel: kind === "channel" ? t("channelName") : t("groupName"),
      namePlaceholder: t("namePlaceholder"),
      description: t("description"),
      descriptionPlaceholder: t("descriptionPlaceholder"),
      isPublic: t("public", { context }),
      selected: t("selected", { count: selectedIds.length }),
      perPage: t("perPage", { size: NEW_CHAT_PAGE_SIZE }),
      range: t("range", { from, to, total: filtered.length }),
      previous: t("previous"),
      next: t("next"),
      cancel: t("cancel"),
      confirm: t(`confirm.${kind}`),
      hint,
      discardTitle: t("discard.title"),
      discardQuestion: t("discard.question"),
      keepEditing: t("discard.keep"),
      discard: t("discard.confirm"),
    },
    state: { kind, query, sector, selectedIds, context, name, description, isPublic, isConfirmingDiscard },
    derived: {
      isDirect,
      isChannel: kind === "channel",
      users,
      selectedUsers,
      allSelected,
      canSubmit,
      hasPrevious: currentPage > 0,
      hasNext: currentPage < pageCount - 1,
      contexts: NEW_CHAT_CONTEXTS,
      sectors: NEW_CHAT_SECTORS,
    },
    handlers: {
      handleKind,
      handleQuery,
      handleSector,
      handleToggleUser,
      handleToggleAll,
      handleRemoveUser: (id: string) => setSelectedIds((prev) => prev.filter((x) => x !== id)),
      handleSubmit,
      handleConfirmUser,
      handleSearchEnter,
      handleClose,
      handleKeepEditing: () => setIsConfirmingDiscard(false),
      handleDiscard: onClose,
      handleExited: reset,
      handleContext: (value: string) => setContext(value),
      handleName: (event: ChangeEvent<HTMLInputElement>) => setName(event.target.value),
      handleDescription: (event: ChangeEvent<HTMLInputElement>) => setDescription(event.target.value),
      handleTogglePublic: () => setIsPublic((v) => !v),
      handlePrevious: () => setPage(Math.max(0, currentPage - 1)),
      handleNext: () => setPage(Math.min(pageCount - 1, currentPage + 1)),
    },
  };
}

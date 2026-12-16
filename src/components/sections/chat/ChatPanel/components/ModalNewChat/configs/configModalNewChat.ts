import type { NewChatKind, NewChatUser } from "../ModalNewChat.types";

export const NEW_CHAT_KINDS: NewChatKind[] = ["direct", "group", "channel"];
export const NEW_CHAT_PAGE_SIZE = 8;
export const NEW_CHAT_CONTEXTS = ["Operação Central"];

const PEOPLE: Array<{ name: string; role: string; sector: string; online: boolean }> = [
  { name: "Ana Beatriz Lima", role: "Atendente N1", sector: "Suporte", online: true },
  { name: "Bruno Carvalho", role: "Especialista N2", sector: "Fibra", online: true },
  { name: "Camila Duarte", role: "Consultora", sector: "Comercial", online: false },
  { name: "Leandro Quintana Borges", role: "Técnico de campo", sector: "Fibra", online: true },
  { name: "Eduarda Fontes", role: "Negociadora sênior", sector: "Retenção", online: true },
  { name: "Felipe Gomes", role: "Analista financeiro", sector: "Financeiro", online: false },
  { name: "Gabriela Hoffmann", role: "Atendente N2", sector: "Suporte", online: true },
  { name: "Henrique Ito", role: "Especialista N2", sector: "Fibra", online: false },
  { name: "Isabela Jardim", role: "Consultora", sector: "Comercial", online: true },
  { name: "Jonas Klein", role: "Supervisor", sector: "Suporte", online: true },
  { name: "Larissa Martins", role: "Negociadora", sector: "Retenção", online: false },
  { name: "Marcos Nogueira", role: "Atendente N1", sector: "Suporte", online: true },
  { name: "Natália Oliveira", role: "Analista financeiro", sector: "Financeiro", online: true },
  { name: "Otávio Pires", role: "Técnico de campo", sector: "Fibra", online: false },
  { name: "Patrícia Queiroz", role: "Negociadora sênior", sector: "Retenção", online: true },
];

export const NEW_CHAT_SECTORS = Array.from(new Set(PEOPLE.map((p) => p.sector)));

// Avatares do Figma (public/avatars), reaproveitados em ciclo.
export const NEW_CHAT_USERS: NewChatUser[] = PEOPLE.map((person, index) => ({
  id: `user-${index + 1}`,
  avatar: `/avatars/user-${(index % 6) + 1}.png`,
  ...person,
}));

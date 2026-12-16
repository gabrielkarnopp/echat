import type { DisconnectReason, TimelineDay } from "../PageHome.types";

// Dados mockados conforme o frame "Workspace_2" do Figma.
export const STATUS_COLORS = { late: "#FA5239", today: "#F9B84B", onTime: "#28AF5A" } as const;

export const STATUS_VALUES = {
  myActivities: { late: 5, today: 8, onTime: 23 },
  receivedDemands: { late: 2, today: 4, onTime: 12 },
  myProtocols: { late: 4, today: 5, onTime: 8 },
  createdDemands: { late: 45, today: 8, onTime: 145 },
} as const;

export const TIMELINE_DAYS: TimelineDay[] = [
  {
    date: "18/03/2023",
    entries: [
      { id: "t1", title: "Protocolo interno", time: "12:16", description: "Iniciado protocolo interno “1863453”." },
      { id: "t2", title: "Projeto", time: "11:34", description: "Iniciado projeto “PINS - Termo de abertura”." },
      { id: "t3", title: "Pausa na jornada", time: "10:13", description: "Pausa na sua Jornada “Pausa para coffeeBreak”." },
      { id: "t4", title: "Compromisso", time: "9:18", description: "Agendado para dia “15/06/2026, às 14:30. Reunião…”" },
      { id: "t5", title: "Tarefa avulsa", time: "9:05", description: "Iniciado Tarefa avulsa “Protocolo 128263 - Venda co…”" },
      { id: "t6", title: "Início da jornada", time: "9:00", description: "" },
    ],
  },
  {
    date: "17/03/2023",
    entries: [{ id: "t7", title: "Fim de jornada", time: "18:01", description: "" }],
  },
];

export const PERFORMANCE_ROWS = [
  { id: "today", labelKey: "today", value: 1, duration: "15min", color: "#02ACF2" },
  { id: "week", labelKey: "week", value: 3, duration: "10h 10min", color: "#28AF5A" },
  { id: "month", labelKey: "month", value: 12, duration: "20h 27min", color: "#6C6CF0" },
] as const;

export const DISCONNECT_REASONS: DisconnectReason[] = [
  { id: "service", label: "Lost service", count: 2088, percent: 93, color: "#FF7164" },
  { id: "carrier", label: "Lost Carrier", count: 91, percent: 4, color: "#AB473E" },
  { id: "nas", label: "NAS Error", count: 60, percent: 3, color: "#63241E" },
  { id: "others", label: "Outros", count: 7, percent: 0, color: "#9CB1C8" },
];

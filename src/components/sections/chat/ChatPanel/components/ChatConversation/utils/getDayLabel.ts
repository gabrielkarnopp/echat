const DAY_MS = 86_400_000;

function startOfDay(timestamp: number): number {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

// Chave do dia (muda à meia-noite local): mensagens com a mesma chave ficam sob o mesmo separador.
export function getDayKey(timestamp: number): number {
  return startOfDay(timestamp);
}

// "Hoje", "Ontem" ou a data por extenso ("12 de março"; com o ano quando não é o atual).
export function getDayLabel(timestamp: number, labels: { today: string; yesterday: string }, now: number = Date.now()): string {
  const diff = Math.round((startOfDay(now) - startOfDay(timestamp)) / DAY_MS);
  if (diff === 0) return labels.today;
  if (diff === 1) return labels.yesterday;
  const sameYear = new Date(timestamp).getFullYear() === new Date(now).getFullYear();
  return new Date(timestamp).toLocaleDateString("pt-BR", { day: "numeric", month: "long", ...(sameYear ? {} : { year: "numeric" }) });
}

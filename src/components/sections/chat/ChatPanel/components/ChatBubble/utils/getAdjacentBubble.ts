// Índice da mensagem vizinha para navegar com ↑/↓ (sem sair dos limites). Retorna null se a tecla não navega.
export function getAdjacentIndex(key: string, current: number, total: number): number | null {
  if (total <= 0 || current < 0) return null;
  if (key === "ArrowUp") return Math.max(0, current - 1);
  if (key === "ArrowDown") return Math.min(total - 1, current + 1);
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
}

// Minúsculas e sem acentos: "conexao" encontra "conexão".
export function normalizeText(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

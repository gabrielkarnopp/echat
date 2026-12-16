export interface PinProps {
  /** Cor do balão em que o pin se apoia (Figma: chat branco/azul). */
  tone?: "white" | "blue";
  /** Rótulo acessível; obrigatório quando o pin é interativo. */
  label?: string;
  /** Quando informado, o pin vira botão e, no hover, mostra o estado "desafixar" (close, fundo vermelho). */
  onClick?: () => void;
  className?: string;
}

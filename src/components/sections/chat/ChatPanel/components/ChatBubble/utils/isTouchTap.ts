// Toque = ponteiro touch/pen (cobre notebook com tela touch, onde `(hover: none)` é falso) ou aparelho sem hover.
export function isTouchTap(pointerType: string | undefined, hoverNone: boolean): boolean {
  return pointerType === "touch" || pointerType === "pen" || hoverNone;
}

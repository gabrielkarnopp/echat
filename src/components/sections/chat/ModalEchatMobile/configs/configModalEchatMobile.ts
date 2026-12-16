// Celular de referência (iPhone 14): tela de 390x844 pt, moldura de 12px.
export const MOBILE_SCREEN = { width: 390, height: 844 } as const;
export const MOBILE_BEZEL = 12;
export const MOBILE_FRAME = { width: MOBILE_SCREEN.width + MOBILE_BEZEL * 2, height: MOBILE_SCREEN.height + MOBILE_BEZEL * 2 } as const;
// Folga mínima entre o aparelho e a borda da janela.
export const MOBILE_VIEWPORT_MARGIN = 24;

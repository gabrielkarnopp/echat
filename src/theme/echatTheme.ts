import { createTheme } from "@mui/material/styles";

// Mesma base de tokens do Design System Voalle usado no service_center.
const fontFamily = 'var(--font-red-hat-display), "Red Hat Display", sans-serif';

export const getEchatTheme = () =>
  createTheme({
    palette: {
      mode: "light",
      primary: { main: "#304A64", dark: "#13283C", light: "#BFD8F3", contrastText: "#FFFFFF" },
      secondary: { main: "#BFD8F3", dark: "#9CB1C8", light: "#D5E4F6", contrastText: "#304A64" },
      error: { main: "#E9786B", light: "#FEF5F4", contrastText: "#FFFFFF" },
      text: { primary: "#4A4A4A", secondary: "#666666", disabled: "#9E9E9E" },
      divider: "#E9EFF2",
      background: { default: "#FFFFFF", paper: "#FFFFFF" },
    },
    typography: {
      fontFamily,
      body1: { fontSize: "1rem", lineHeight: "1.5rem", letterSpacing: "0.5px" },
      body2: { fontSize: "0.875rem", lineHeight: "1.25rem", letterSpacing: "0.25px" },
      button: { fontFamily, textTransform: "none", fontWeight: 500 },
    },
    shape: { borderRadius: 8 },
    spacing: 4,
    components: {
      // Figma "Tooltip": fundo --tooltip #2D3135, texto inverso, Red Hat Display 12/16 com 0.4px.
      MuiTooltip: {
        defaultProps: { placement: "top", enterDelay: 300 },
        styleOverrides: {
          tooltip: {
            backgroundColor: "#2D3135",
            color: "#FFFFFF",
            padding: "4px 8px",
            borderRadius: 3,
            fontFamily,
            fontSize: 12,
            fontWeight: 400,
            lineHeight: "16px",
            letterSpacing: "0.4px",
            textAlign: "center",
            whiteSpace: "nowrap",
            maxWidth: "none",
          },
        },
      },
      // Foco por teclado visível em qualquer botão/ícone/campo (mesmo contorno do NavBarIcon).
      MuiButtonBase: {
        styleOverrides: { root: { "&.Mui-focusVisible": { outline: "2px solid #306FEF", outlineOffset: -2 } } },
      },
      MuiInputBase: {
        styleOverrides: { root: { "&.Mui-focused": { outline: "2px solid #306FEF", outlineOffset: 2, borderRadius: 2 } } },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { height: 40, borderRadius: 4 } },
      },
    },
  });

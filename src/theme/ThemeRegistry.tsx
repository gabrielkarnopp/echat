"use client";

import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { getEchatTheme } from "./echatTheme";

export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={getEchatTheme()}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}

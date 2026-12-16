import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import { useChatSidePanel } from "./hooks/useChatSidePanel";

interface ChatSidePanelProps {
  /** Nome acessível do painel (o mesmo título exibido no cabeçalho). */
  label: string;
  onClose: () => void;
  children: ReactNode;
}

// Coluna lateral (405px; 100% no modo estreito via --chat-side-width) com foco gerenciado e fechamento por Esc.
export default function ChatSidePanel({ label, onClose, children }: ChatSidePanelProps) {
  const { ref, handlers } = useChatSidePanel({ onClose });
  return (
    <Box
      component="aside"
      ref={ref}
      tabIndex={-1}
      aria-label={label}
      onKeyDown={handlers.handleKeyDown}
      sx={{ width: "var(--chat-side-width, 405px)", maxWidth: "100%", flexShrink: 0, display: "flex", flexDirection: "column", bgcolor: "#FFFFFF", borderLeft: "1px solid #E9EFF2", outline: "none" }}
    >
      {children}
    </Box>
  );
}

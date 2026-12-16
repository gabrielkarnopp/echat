"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import Icon from "@/components/primitives/Icon/Icon";
import type { ModalDiscardNewChatProps } from "./ModalDiscardNewChat.types";

const buttonSx = { px: "24px", fontSize: 14, letterSpacing: "0.1px" } as const;

// Só fecha pelos botões: Esc e clique no fundo são ignorados (sem onClose).
export default function ModalDiscardNewChat({ open, title, question, cancelLabel, confirmLabel, onCancel, onConfirm }: ModalDiscardNewChatProps) {
  return (
    <Dialog
      open={open}
      disableEscapeKeyDown
      aria-labelledby="discard-new-chat-title"
      slotProps={{
        backdrop: { sx: { backgroundColor: "rgba(0, 0, 0, 0.1)" } },
        paper: { sx: { width: 580, maxWidth: "calc(100vw - 32px)", height: 330, m: 0, borderRadius: "4px", boxShadow: "0 8px 24px rgba(19, 40, 60, 0.24)" } },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: "12px", height: 48, flexShrink: 0, pl: "16px", pr: "8px", borderBottom: "1px solid #E9EFF2" }}>
        <Box id="discard-new-chat-title" component="h2" sx={{ flex: 1, m: 0, fontSize: 16, fontWeight: 500, lineHeight: "24px", letterSpacing: "0.15px", color: "text.primary" }}>
          {title}
        </Box>
        <Box aria-hidden sx={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, color: "#9CB1C8" }}>
          <Icon name="close" size={24} />
        </Box>
      </Box>
      <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", gap: "24px", p: "24px" }}>
        <Box sx={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "16px" }}>
          <Box component="img" src="/images/lixo.png" alt="" sx={{ width: 65, height: 65, objectFit: "cover" }} />
          <Box component="p" sx={{ m: 0, fontSize: 16, lineHeight: "24px", letterSpacing: "0.5px", textAlign: "center", color: "text.primary" }}>
            {question}
          </Box>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: "24px", flexShrink: 0 }}>
          <Button variant="outlined" color="error" autoFocus onClick={onCancel} sx={buttonSx}>
            {cancelLabel}
          </Button>
          <Button variant="contained" onClick={onConfirm} sx={buttonSx}>
            {confirmLabel}
          </Button>
        </Box>
      </Box>
    </Dialog>
  );
}

"use client";

import Button from "@mui/material/Button";
import Snackbar from "@mui/material/Snackbar";
import type { ChatNoticeProps } from "./ChatNotice.types";

// Aviso curto com "Desfazer" (arquivar, silenciar). Fecha sozinho em 6s.
export default function ChatNotice({ open, message, undoLabel, onUndo, onClose, offsetBottom = 0 }: ChatNoticeProps) {
  return (
    <Snackbar
      open={open}
      autoHideDuration={6000}
      onClose={(_event, reason) => {
        if (reason !== "clickaway") onClose();
      }}
      message={message}
      sx={offsetBottom ? { bottom: offsetBottom + 8, left: 8, right: 8 } : undefined}
      anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      action={
        <Button size="small" onClick={onUndo} sx={{ color: "#9CC3EA", fontWeight: 600 }}>
          {undoLabel}
        </Button>
      }
    />
  );
}

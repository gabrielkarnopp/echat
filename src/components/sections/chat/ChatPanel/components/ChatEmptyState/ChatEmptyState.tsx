import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";

interface ChatEmptyStateProps {
  title: string;
  description: string;
  large?: boolean;
  leftBorder?: boolean;
  /** Ação opcional abaixo do texto (ex.: iniciar uma conversa nova). */
  actionLabel?: string;
  onAction?: () => void;
}

export default function ChatEmptyState({ title, description, large = false, leftBorder = true, actionLabel, onAction }: ChatEmptyStateProps) {
  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: large ? "16px" : "13px",
        bgcolor: "#FFFFFF",
        borderLeft: leftBorder ? "1px solid #E9EFF2" : "none",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/chat-empty.svg" alt="" width={large ? 372 : 307} height={large ? 248 : 205} style={{ maxWidth: "100%", height: "auto" }} />
      <Box sx={{ width: large ? 339 : 280, maxWidth: "100%", textAlign: "center", color: "#353535" }}>
        <Box component="p" sx={{ m: 0, fontSize: large ? 18 : 14.85, fontWeight: 700 }}>
          {title}
        </Box>
        <Box component="p" sx={{ m: 0, fontSize: large ? 16 : 13.2, fontWeight: 400 }}>
          {description}
        </Box>
      </Box>
      {actionLabel && onAction && (
        <ButtonBase onClick={onAction} sx={{ minHeight: 36, px: "16px", borderRadius: "4px", bgcolor: "#304A64", color: "#FFFFFF", fontSize: 14, fontWeight: 500 }}>
          {actionLabel}
        </ButtonBase>
      )}
    </Box>
  );
}

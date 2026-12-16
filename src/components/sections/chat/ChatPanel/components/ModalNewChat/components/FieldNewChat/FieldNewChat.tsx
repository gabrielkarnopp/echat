import Box from "@mui/material/Box";
import InputBase from "@mui/material/InputBase";
import Icon from "@/components/primitives/Icon/Icon";
import type { FieldNewChatProps } from "./FieldNewChat.types";

// Campo de texto do Figma: rótulo opcional acima, borda divider, 40px (ou 88px quando multilinha).
export default function FieldNewChat({ label, value, placeholder, multiline = false, searchIcon = false, autoFocus = false, onChange, onEnter }: FieldNewChatProps) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
      {label && (
        <Box component="label" sx={{ pb: "8px", pr: "8px", fontSize: 14, lineHeight: "20px", letterSpacing: "0.25px", color: "text.primary" }}>
          {label}
        </Box>
      )}
      <Box
        sx={{
          display: "flex",
          alignItems: multiline ? "flex-start" : "center",
          gap: "12px",
          height: multiline ? 88 : 40,
          px: multiline ? "16px" : "8px",
          py: multiline ? "16px" : "4px",
          border: "1px solid #E9EFF2",
          borderRadius: "4px",
          color: "text.primary",
          "&:focus-within": { borderColor: "primary.main" },
        }}
      >
        {searchIcon && <Icon name="search" size={24} />}
        <InputBase
          value={value}
          onChange={onChange}
          onKeyDown={(event) => {
            if (event.key === "Enter" && onEnter && !multiline) {
              event.preventDefault();
              onEnter();
            }
          }}
          autoFocus={autoFocus}
          placeholder={placeholder}
          multiline={multiline}
          rows={multiline ? 2 : undefined}
          inputProps={{ "aria-label": label ?? placeholder }}
          // Placeholder #757575 sobre branco: 4,6:1 (o token text.disabled #9E9E9E só chega a 2,7:1).
          // Foco do Figma: só a borda blue-600 (primary.main) no container; sem o outline global do tema.
          sx={{ flex: 1, fontSize: 14, lineHeight: "20px", letterSpacing: "0.25px", "&.Mui-focused": { outline: "none" }, "& input::placeholder, & textarea::placeholder": { color: "#757575", opacity: 1 } }}
        />
      </Box>
    </Box>
  );
}

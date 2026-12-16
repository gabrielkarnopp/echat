import Box from "@mui/material/Box";
import type { AvatarProps } from "./Avatar.types";

export default function Avatar({ initials, color, size = 24, online = false, textColor = "#FFFFFF" }: AvatarProps) {
  return (
    <Box sx={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <Box
        aria-hidden
        sx={{
          width: size,
          height: size,
          borderRadius: "50%",
          bgcolor: color,
          color: textColor,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: Math.round(size * 0.42),
          fontWeight: 500,
          lineHeight: 1,
          userSelect: "none",
        }}
      >
        {initials}
      </Box>
      {online && (
        <Box
          sx={{
            position: "absolute",
            right: -1,
            bottom: -1,
            width: Math.max(6, Math.round(size * 0.33)),
            height: Math.max(6, Math.round(size * 0.33)),
            borderRadius: "50%",
            bgcolor: "#28AF5A",
            border: "1px solid #FFFFFF",
          }}
        />
      )}
    </Box>
  );
}

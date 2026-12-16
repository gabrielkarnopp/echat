import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Icon from "@/components/primitives/Icon/Icon";

interface WidgetCardProps {
  title: ReactNode;
  showInfo?: boolean;
  children: ReactNode;
}

export default function WidgetCard({ title, showInfo = true, children }: WidgetCardProps) {
  return (
    <Box sx={{ bgcolor: "#FFFFFF", borderRadius: "3px", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <Box
        sx={{ height: 44, px: "16px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid #E9EFF2", color: "#4A4A4A" }}
      >
        <Box component="h2" sx={{ m: 0, flex: 1, fontSize: 16, fontWeight: 700, lineHeight: "24px" }}>
          {title}
        </Box>
        {showInfo && <Icon name="info" size={18} color="#9CB1C8" />}
        <Icon name="dragIndicator" size={20} color="#9CB1C8" />
      </Box>
      {children}
    </Box>
  );
}

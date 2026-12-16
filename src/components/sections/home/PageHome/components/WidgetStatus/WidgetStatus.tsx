import Box from "@mui/material/Box";
import WidgetCard from "../WidgetCard/WidgetCard";
import { STATUS_COLORS } from "../../configs/configPageHome";
import type { StatusLabels, StatusWidgetData } from "../../PageHome.types";

interface WidgetStatusProps {
  data: StatusWidgetData;
  labels: StatusLabels;
}

const KEYS = ["late", "today", "onTime"] as const;

export default function WidgetStatus({ data, labels }: WidgetStatusProps) {
  return (
    <WidgetCard title={data.title}>
      <Box sx={{ px: "16px", pt: "20px", pb: "16px", display: "flex", flexDirection: "column", gap: "24px" }}>
        <Box sx={{ display: "flex", gap: "2px", height: 8 }} aria-hidden>
          {KEYS.map((k) => (
            <Box key={k} sx={{ flex: Math.max(data[k], 1), bgcolor: STATUS_COLORS[k], minWidth: 4 }} />
          ))}
        </Box>
        <Box sx={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
          {KEYS.map((k) => (
            <Box key={k} sx={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: 0 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: "8px", fontSize: 14, color: "#4A4A4A" }}>
                <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: STATUS_COLORS[k] }} />
                {labels[k]}
              </Box>
              <Box sx={{ pl: "16px", fontSize: 24, fontWeight: 500, lineHeight: "32px", color: "#4A4A4A" }}>{data[k]}</Box>
            </Box>
          ))}
        </Box>
      </Box>
    </WidgetCard>
  );
}

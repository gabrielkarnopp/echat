import Box from "@mui/material/Box";
import Icon from "@/components/primitives/Icon/Icon";
import WidgetCard from "../WidgetCard/WidgetCard";

interface WidgetPerformanceProps {
  title: string;
  period: string;
  updated: string;
  updatedAt: string;
  rows: { id: string; label: string; value: number; duration: string; color: string }[];
}

export default function WidgetPerformance({ title, period, updated, updatedAt, rows }: WidgetPerformanceProps) {
  return (
    <WidgetCard
      showInfo={false}
      title={
        <>
          <Box component="span" sx={{ fontWeight: 700 }}>{title}</Box>
          <Box component="span" sx={{ fontWeight: 400 }}> - {period}</Box>
        </>
      }
    >
      <Box sx={{ p: "24px", display: "flex", flexDirection: "column", gap: "48px" }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "24px", flexWrap: "wrap" }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {rows.map((r) => (
              <Box key={r.id}>
                <Box sx={{ display: "flex", alignItems: "center", gap: "8px", fontSize: 14, color: "#4A4A4A" }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: r.color }} />
                  {r.label}
                </Box>
                <Box sx={{ display: "flex", alignItems: "baseline", gap: "32px", pl: "16px", color: "#4A4A4A" }}>
                  <Box component="span" sx={{ fontSize: 24, fontWeight: 500, lineHeight: "32px", minWidth: 24 }}>{r.value}</Box>
                  <Box component="span" sx={{ fontSize: 14, fontWeight: 600 }}>{r.duration}</Box>
                </Box>
              </Box>
            ))}
          </Box>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/performance.png" alt="" width={160} height={160} style={{ maxWidth: "100%", height: "auto" }} />
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: "8px", fontSize: 14, color: "#4A4A4A" }}>
          <Icon name="info" size={18} color="#9CB1C8" />
          <span>
            {updated} <strong>{updatedAt}</strong>
          </span>
        </Box>
      </Box>
    </WidgetCard>
  );
}

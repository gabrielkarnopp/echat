import Box from "@mui/material/Box";
import WidgetCard from "../WidgetCard/WidgetCard";
import type { DisconnectReason } from "../../PageHome.types";

interface WidgetDisconnectProps {
  title: string;
  reasons: DisconnectReason[];
}

export default function WidgetDisconnect({ title, reasons }: WidgetDisconnectProps) {
  let acc = 0;
  const stops = reasons
    .filter((r) => r.percent > 0)
    .map((r) => {
      const start = acc;
      acc += r.percent;
      return `${r.color} ${start}% ${acc}%`;
    })
    .join(", ");

  return (
    <WidgetCard title={title} showInfo={false}>
      <Box sx={{ p: "16px", display: "flex", alignItems: "center", gap: "24px" }}>
        <Box
          aria-hidden
          sx={{
            width: 94,
            height: 94,
            flexShrink: 0,
            borderRadius: "50%",
            background: `conic-gradient(${stops})`,
            mask: "radial-gradient(circle, transparent 36px, #000 37px)",
            WebkitMask: "radial-gradient(circle, transparent 36px, #000 37px)",
            ml: "8px",
          }}
        />
        <Box component="table" sx={{ borderCollapse: "collapse", fontSize: 13, color: "#4A4A4A", flex: 1 }}>
          <tbody>
            {reasons.map((r) => (
              <Box component="tr" key={r.id}>
                <Box component="td" sx={{ py: "5px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: r.color }} />
                  {r.label}
                </Box>
                <Box component="td" sx={{ textAlign: "right", px: "12px" }}>{r.count}</Box>
                <Box component="td" sx={{ textAlign: "right" }}>{r.percent}%</Box>
              </Box>
            ))}
          </tbody>
        </Box>
      </Box>
    </WidgetCard>
  );
}

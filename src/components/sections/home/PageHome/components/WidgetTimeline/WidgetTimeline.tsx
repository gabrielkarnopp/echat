import Box from "@mui/material/Box";
import Icon from "@/components/primitives/Icon/Icon";
import type { TimelineDay } from "../../PageHome.types";

interface WidgetTimelineProps {
  title: string;
  days: TimelineDay[];
}

export default function WidgetTimeline({ title, days }: WidgetTimelineProps) {
  return (
    <Box sx={{ bgcolor: "#FFFFFF", borderRadius: "3px", display: "flex", flexDirection: "column", overflow: "hidden", maxHeight: 739, minHeight: 0 }}>
      <Box sx={{ height: 44, px: "16px", display: "flex", alignItems: "center", borderBottom: "1px solid #E9EFF2", flexShrink: 0 }}>
        <Box component="h2" sx={{ m: 0, fontSize: 16, fontWeight: 700, lineHeight: "24px", color: "#4A4A4A" }}>
          {title}
        </Box>
      </Box>
      <Box sx={{ overflowY: "auto", p: "16px 16px 16px 24px", display: "flex", flexDirection: "column", gap: "12px" }}>
        {days.map((day) => (
          <Box key={day.date} sx={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <Box sx={{ fontSize: 14, color: "#4A4A4A" }}>{day.date}</Box>
            {day.entries.map((e) => (
              <Box key={e.id} sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: "8px", fontSize: 14, color: "#4A4A4A" }}>
                  <Box sx={{ width: 32, height: 32, border: "1px solid #E9EFF2", borderRadius: "4px", display: "flex", alignItems: "center", justifyContent: "center", color: "#9CB1C8" }}>
                    <Icon name="edit" size={16} />
                  </Box>
                  <Box component="span">
                    <Box component="strong" sx={{ fontWeight: 600 }}>
                      {e.title} -{" "}
                    </Box>
                    {e.time}
                  </Box>
                </Box>
                {e.description && (
                  <Box sx={{ ml: "16px", pl: "12px", borderLeft: "1px solid #E9EFF2", fontSize: 13, lineHeight: "19px", color: "#4A4A4A" }}>
                    {e.description}
                  </Box>
                )}
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Icon from "@/components/primitives/Icon/Icon";
import type { SectionNewChatPaginationProps } from "./SectionNewChatPagination.types";

const textSx = { fontSize: 12, lineHeight: "16px", letterSpacing: "0.4px", color: "text.primary" } as const;

export default function SectionNewChatPagination({ selected, perPage, range, previousLabel, nextLabel, hasPrevious, hasNext, onPrevious, onNext }: SectionNewChatPaginationProps) {
  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", columnGap: "16px", pl: "12px" }}>
      <Box sx={textSx}>{selected}</Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0 16px", ml: "auto" }}>
        <Box sx={textSx}>{perPage}</Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: "4px", ...textSx }}>
          {range}
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <IconButton aria-label={previousLabel} disabled={!hasPrevious} onClick={onPrevious} sx={{ width: 40, height: 40, borderRadius: "4px", color: "text.primary" }}>
              <Icon name="chevronLeft" size={24} />
            </IconButton>
            <IconButton aria-label={nextLabel} disabled={!hasNext} onClick={onNext} sx={{ width: 40, height: 40, borderRadius: "4px", color: "text.primary" }}>
              <Icon name="chevronRight" size={24} />
            </IconButton>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

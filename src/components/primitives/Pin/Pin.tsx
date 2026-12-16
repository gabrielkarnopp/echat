import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Icon from "@/components/primitives/Icon/Icon";
import type { PinProps } from "./Pin.types";

const TONE_BG = { white: "#F3F6F8", blue: "#BFD8F3" } as const;
const ALERT_RED_BG = "#F8D7DA";
const ALERT_RED = "#DC3545";

// Figma "pin": default = ícone keep; hover = fundo alerts/red-bg com ícone close.
export default function Pin({ tone = "white", label, onClick, className }: PinProps) {
  const sx = {
    display: "inline-flex",
    alignItems: "center",
    p: "2px",
    border: "2px solid #FFFFFF",
    borderRadius: "100px",
    bgcolor: TONE_BG[tone],
    color: "#4A4A4A",
    "& .pin-close": { display: "none" },
    "&:hover, &:focus-visible": onClick
      ? { bgcolor: ALERT_RED_BG, color: ALERT_RED, "& .pin-keep": { display: "none" }, "& .pin-close": { display: "block" } }
      : undefined,
  };

  const content = (
    <>
      <Box component="span" className="pin-keep" sx={{ display: "block", lineHeight: 0 }}>
        <Icon name="keep" size={16} />
      </Box>
      <Box component="span" className="pin-close" sx={{ lineHeight: 0 }}>
        <Icon name="close" size={16} />
      </Box>
    </>
  );

  if (!onClick) {
    return (
      <Box component="span" className={className} role={label ? "img" : undefined} aria-label={label} sx={sx}>
        {content}
      </Box>
    );
  }

  return (
    <ButtonBase className={className} aria-label={label} onClick={onClick} sx={sx}>
      {content}
    </ButtonBase>
  );
}

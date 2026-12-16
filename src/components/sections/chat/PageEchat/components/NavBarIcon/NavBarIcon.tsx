import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Icon from "@/components/primitives/Icon/Icon";
import type { NavBarIconProps } from "../../PageEchat.types";

const TILE_BG = { echat: "#306FEF", elleven: "#13283C", explorar: "rgba(19, 40, 60, 0.2)", arquivadas: "rgba(19, 40, 60, 0.2)", favoritos: "rgba(19, 40, 60, 0.2)" } as const;

// Estados do Figma (NavBarIcon): selected = barra 4x24 escura; notification = badge; default = só o tile.
// O badge permanece visível também quando selecionado.
export default function NavBarIcon({ app, label, selected, badge, onSelect }: NavBarIconProps) {
  const hasBadge = Boolean(badge);

  return (
    <ButtonBase
      onClick={onSelect}
      aria-label={label}
      aria-pressed={selected}
      disableRipple
      sx={{ position: "relative", width: "100%", justifyContent: "flex-start", gap: "8px", borderRadius: "4px", "&.Mui-focusVisible": { outline: "2px solid #306FEF" } }}
    >
      <Box sx={{ width: 4, height: selected ? 24 : hasBadge ? 4 : 36, flexShrink: 0, bgcolor: selected ? "#13283C" : "transparent", borderRadius: "0 2px 2px 0" }} />
      <Box
        sx={{
          width: 36,
          height: 36,
          boxSizing: "border-box",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: "10px",
          borderRadius: "8px",
          bgcolor: TILE_BG[app],
          color: "#FFFFFF",
          fontSize: 12, lineHeight: "16px",
          fontWeight: 700,
        }}
      >
        {app === "echat" && <Icon name="home" size={16} />}
        {app === "elleven" && "EL"}
        {app === "explorar" && <Icon name="travelExplore" size={16} color="#13283C" />}
        {app === "arquivadas" && <Icon name="archive" size={16} color="#13283C" />}
        {app === "favoritos" && <Icon name="starOutline" size={16} color="#13283C" />}
      </Box>
      {hasBadge && (
        <Box
          component="span"
          sx={{ position: "absolute", left: 35, top: 24, minWidth: 16, maxWidth: 34, px: "4px", boxSizing: "border-box", overflow: "hidden", bgcolor: "#E9786B", border: "1px solid #F5F5F5", borderRadius: "100px", color: "#FFFFFF", fontSize: 11, fontWeight: 500, lineHeight: "14px", letterSpacing: "0.5px", textAlign: "center" }}
        >
          {badge}
        </Box>
      )}
    </ButtonBase>
  );
}

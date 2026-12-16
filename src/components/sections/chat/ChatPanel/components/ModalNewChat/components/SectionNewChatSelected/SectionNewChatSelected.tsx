"use client";

import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Icon from "@/components/primitives/Icon/Icon";
import { useSectionNewChatSelected } from "./hooks/useSectionNewChatSelected";
import type { SectionNewChatSelectedProps } from "./SectionNewChatSelected.types";

const chipSx = { flexShrink: 0, height: 24, borderRadius: "2px", bgcolor: "transparent", color: "text.secondary", fontSize: 14, letterSpacing: "0.25px", "& .MuiChip-label": { px: 0 }, "& .MuiChip-deleteIcon": { m: 0 } } as const;

export default function SectionNewChatSelected({ users, removeLabel, listLabel, onRemove }: SectionNewChatSelectedProps) {
  const { containerRef, measureRef, visibleCount, hiddenCount, anchor, isMenuOpen, handleOpenMenu, handleCloseMenu } = useSectionNewChatSelected({ users });

  const renderChip = (user: SectionNewChatSelectedProps["users"][number], interactive: boolean) => (
    <Chip
      key={user.id}
      size="small"
      label={user.name}
      onDelete={interactive ? () => onRemove(user.id) : undefined}
      deleteIcon={
        // O Chip injeta o onClick no ícone; o Icon não repassa props, então vai um wrapper.
        <Box component="span" role="img" aria-label={removeLabel.replace("{name}", user.name)} sx={{ display: "flex", cursor: "pointer" }}>
          <Icon name="close" size={20} />
        </Box>
      }
      sx={chipSx}
    />
  );

  return (
    <Box ref={containerRef} sx={{ position: "relative", flexShrink: 0, minHeight: 24 }} aria-live="polite">
      {/* Fileira oculta só para medir a largura de cada chip. */}
      <Box ref={measureRef} aria-hidden sx={{ position: "absolute", left: 0, top: 0, display: "flex", gap: "8px", visibility: "hidden", pointerEvents: "none", whiteSpace: "nowrap" }}>
        {users.map((user) => renderChip(user, false))}
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: "8px", overflow: "hidden" }}>
        {users.slice(0, visibleCount).map((user) => renderChip(user, true))}
        {hiddenCount > 0 && (
          <Chip
            size="small"
            clickable
            label={
              <Box component="span" sx={{ display: "flex", alignItems: "center" }}>
                {`+${hiddenCount}`}
                <Icon name="arrowDropDown" size={24} />
              </Box>
            }
            aria-label={listLabel}
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
            onClick={handleOpenMenu}
            sx={{ ...chipSx, bgcolor: "#E6F4FD", fontWeight: 500, letterSpacing: "0.1px", px: "8px", "&:hover": { bgcolor: "#E6F4FD" }, "& .MuiChip-label": { px: 0, pr: "1px" } }}
          />
        )}
      </Box>

      <Menu anchorEl={anchor} open={isMenuOpen && hiddenCount > 0} onClose={handleCloseMenu} slotProps={{ paper: { sx: { maxHeight: 280, minWidth: 240 } } }}>
        {users.map((user) => (
          <MenuItem key={user.id} disableRipple sx={{ gap: "8px", fontSize: 14, justifyContent: "space-between" }}>
            {user.name}
            <IconButton size="small" aria-label={removeLabel.replace("{name}", user.name)} onClick={() => onRemove(user.id)} sx={{ color: "#9CB1C8" }}>
              <Icon name="close" size={16} />
            </IconButton>
          </MenuItem>
        ))}
      </Menu>
    </Box>
  );
}

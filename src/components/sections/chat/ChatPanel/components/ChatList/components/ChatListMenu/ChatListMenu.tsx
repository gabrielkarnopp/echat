import Box from "@mui/material/Box";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Icon from "@/components/primitives/Icon/Icon";
import type { IconName } from "@/components/primitives/Icon/Icon.types";
import type { ChatLabels, ChatListDensity, ChatListing } from "../../../../ChatPanel.types";
import { useChatListMenu, type ChatListMenuGroup } from "./hooks/useChatListMenu";

interface ChatListMenuProps {
  anchorEl: HTMLElement | null;
  labels: ChatLabels["listMenu"];
  density: ChatListDensity;
  listing: ChatListing;
  onDensity: (value: ChatListDensity) => void;
  onListing: (value: ChatListing) => void;
  onClose: () => void;
}

const DENSITIES: ChatListDensity[] = ["spacious", "default", "compact"];
const LISTINGS: ChatListing[] = ["channelsFirst", "unreadFirst"];

// Ícone à esquerda de cada opção (Figma LeadingIcon).
const OPTION_ICONS: Record<ChatListDensity | ChatListing, IconName> = {
  spacious: "densityLarge",
  default: "densityMedium",
  compact: "densitySmall",
  channelsFirst: "verticalAlignTop",
  unreadFirst: "markChatUnread",
};

// Figma "Menu de opções": item da lista (40px, hover preto 8%).
const ITEM_SX = {
  height: 40,
  p: "8px",
  gap: "8px",
  borderRadius: "4px",
  fontSize: 14,
  lineHeight: "20px",
  letterSpacing: "0.25px",
  color: "#4A4A4A",
  "&:hover": { bgcolor: "rgba(0, 0, 0, 0.08)" },
  "&.Mui-focusVisible": { bgcolor: "rgba(0, 0, 0, 0.08)" },
} as const;

interface GroupProps<T extends ChatListDensity | ChatListing> {
  group: ChatListMenuGroup;
  icon: IconName;
  title: string;
  options: T[];
  optionLabels: Record<T, string>;
  value: T;
  collapsed: boolean;
  onToggle: (group: ChatListMenuGroup) => void;
  onSelect: (value: T) => void;
}

function Group<T extends ChatListDensity | ChatListing>({ group, icon, title, options, optionLabels, value, collapsed, onToggle, onSelect }: GroupProps<T>) {
  return (
    <Box role="group" aria-label={title} sx={{ display: "flex", flexDirection: "column" }}>
      <MenuItem aria-expanded={!collapsed} onClick={() => onToggle(group)} sx={ITEM_SX}>
        <Box sx={{ display: "flex", color: "#9CB1C8" }}>
          <Icon name={icon} size={20} />
        </Box>
        <Box sx={{ flex: 1 }}>{title}</Box>
        <Box sx={{ display: "flex", transform: collapsed ? "rotate(180deg)" : "none", transition: "transform 120ms ease" }}>
          <Icon name="keyboardControlKey" size={20} color="#4A4A4A" />
        </Box>
      </MenuItem>
      {!collapsed && (
        <Box sx={{ display: "flex", flexDirection: "column", pl: "36px" }}>
          {options.map((option) => {
            const selected = option === value;
            return (
              <MenuItem
                key={option}
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => onSelect(option)}
                sx={{ ...ITEM_SX, ...(selected && { bgcolor: "#304A64", color: "#FFFFFF", "&:hover": { bgcolor: "#304A64" }, "&.Mui-focusVisible": { bgcolor: "#304A64" } }) }}
              >
                <Box sx={{ width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: selected ? "#FFFFFF" : "#9CB1C8" }}>
                  <Icon name={OPTION_ICONS[option]} size={20} />
                </Box>
                {optionLabels[option]}
              </MenuItem>
            );
          })}
        </Box>
      )}
    </Box>
  );
}

export default function ChatListMenu({ anchorEl, labels, density, listing, onDensity, onListing, onClose }: ChatListMenuProps) {
  const { openGroup, handlers } = useChatListMenu();

  return (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={onClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      transformOrigin={{ vertical: "top", horizontal: "right" }}
      slotProps={{ paper: { sx: { width: 300, maxWidth: "calc(100vw - 32px)", boxSizing: "border-box", p: "8px", bgcolor: "#FFFFFF", border: "1px solid #E5EBF0", borderRadius: "4px", boxShadow: "0 4px 12px rgba(19, 40, 60, 0.16)" } }, list: { sx: { p: 0 } } }}
    >
      <Group
        group="density"
        icon="formatLineSpacing"
        title={labels.density}
        options={DENSITIES}
        optionLabels={labels.densityOptions}
        value={density}
        collapsed={openGroup !== "density"}
        onToggle={handlers.handleToggleGroup}
        onSelect={onDensity}
      />
      <Group
        group="listing"
        icon="listBullets"
        title={labels.listing}
        options={LISTINGS}
        optionLabels={labels.listingOptions}
        value={listing}
        collapsed={openGroup !== "listing"}
        onToggle={handlers.handleToggleGroup}
        onSelect={onListing}
      />
    </Menu>
  );
}

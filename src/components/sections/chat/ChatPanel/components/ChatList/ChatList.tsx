import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import InputBase from "@mui/material/InputBase";
import Icon from "@/components/primitives/Icon/Icon";
import type { ChatContact, ChatFilter, ChatLabels, ChatListDensity, ChatListView } from "../../ChatPanel.types";
import ChatListItem from "../ChatListItem/ChatListItem";
import ChatListMenu from "./components/ChatListMenu/ChatListMenu";
import { useChatList, type ChatListSection } from "./hooks/useChatList";

interface ChatListProps {
  labels: ChatLabels;
  query: string;
  filter: ChatFilter;
  filters: ChatFilter[];
  contacts: ChatContact[];
  selectedId: string | null;
  width?: number;
  /** Acompanha a largura do painel (lista sozinha). Sem isso, usa `width` fixo (lista + conversa). */
  fluid?: boolean;
  view?: ChatListView;
  onQuery: (value: string) => void;
  onFilter: (value: ChatFilter) => void;
  onSelect: (id: string) => void;
  onNewConversation: () => void;
  onTogglePin?: (id: string) => void;
  onMarkUnread?: (id: string) => void;
  onToggleMute?: (id: string) => void;
  onToggleArchive?: (id: string) => void;
}

// Espaço entre itens por densidade.
const GAP: Record<ChatListDensity, string> = { spacious: "8px", default: "4px", compact: "0px" };

interface SectionProps {
  section: ChatListSection;
  title: string;
  items: ChatContact[];
  collapsed: boolean;
  selectedId: string | null;
  density: ChatListDensity;
  menuLabels: ChatLabels["listItemMenu"];
  onToggle: (section: ChatListSection) => void;
  onSelect: (id: string) => void;
  onTogglePin?: (id: string) => void;
  onMarkUnread?: (id: string) => void;
  onToggleMute?: (id: string) => void;
  onToggleArchive?: (id: string) => void;
}

function Section({ section, title, items, collapsed, selectedId, density, menuLabels, onToggle, onSelect, onTogglePin, onMarkUnread, onToggleMute, onToggleArchive }: SectionProps) {
  if (items.length === 0) return null;
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      <ButtonBase
        aria-expanded={!collapsed}
        onClick={() => onToggle(section)}
        sx={{ justifyContent: "flex-start", gap: "8px", minHeight: 24, fontSize: 12, lineHeight: "16px", color: "text.primary", borderRadius: "4px" }}
      >
        <Box sx={{ display: "flex", transform: collapsed ? "rotate(-90deg)" : "none", transition: "transform 120ms ease" }}>
          <Icon name="expandMore" size={16} />
        </Box>
        {title}
      </ButtonBase>
      {!collapsed && (
        <Box component="ul" sx={{ display: "flex", flexDirection: "column", gap: GAP[density], m: 0, p: 0, listStyle: "none" }}>
          {items.map((c) => (
            <li key={c.id}>
              <ChatListItem contact={c} selected={selectedId === c.id} density={density} menuLabels={menuLabels} onSelect={onSelect} onTogglePin={onTogglePin} onMarkUnread={onMarkUnread} onToggleMute={onToggleMute} onToggleArchive={onToggleArchive} />
            </li>
          ))}
        </Box>
      )}
    </Box>
  );
}

export default function ChatList({ labels, query, filter, filters, contacts, selectedId, width = 412, fluid = false, view = "all", onQuery, onFilter, onSelect, onNewConversation, onTogglePin, onMarkUnread, onToggleMute, onToggleArchive }: ChatListProps) {
  const { newConversationTitle, collapsed, menuAnchor, density, listing, handlers } = useChatList({ newConversationLabel: labels.newConversation, onNewConversation });
  // "Não lidas no topo": ordenação estável dentro de cada seção.
  const sortUnread = (items: ChatContact[]) => (listing === "unreadFirst" ? [...items].sort((a, b) => Number(Boolean(b.unreadCount)) - Number(Boolean(a.unreadCount))) : items);
  // Conversas fixadas ganham a própria seção "Fixado" no topo e saem das seções por tipo.
  const pinned = sortUnread(contacts.filter((c) => c.pinned));
  const direct = sortUnread(contacts.filter((c) => !c.pinned && c.kind === "direct"));
  const channels = sortUnread(contacts.filter((c) => !c.pinned && c.kind === "channel"));
  const channelsFirst = listing === "channelsFirst";

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "16px", p: "16px", boxSizing: "border-box", width: fluid ? "100%" : width, maxWidth: "100%", flexShrink: fluid ? 1 : 0, overflowY: "auto" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <Box
          sx={{
            flex: 1,
            height: 40,
            px: "12px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            bgcolor: "#FFFFFF",
            border: "1px solid #E9EFF2",
            borderRadius: "4px",
            color: "#6F8BA8",
            "&:focus-within": { borderColor: "primary.main" },
          }}
        >
          <Icon name="search" size={20} />
          <InputBase
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={labels.search}
            inputProps={{ "aria-label": labels.search }}
            sx={{ flex: 1, alignSelf: "stretch", fontSize: 12, lineHeight: "16px", color: "text.primary", "&.Mui-focused": { outline: "none" }, "& input::placeholder": { color: "#6B6B6B", opacity: 1 } }}
          />
        </Box>
        <Box sx={{ display: "flex", color: "#304A64" }}>
          <Tooltip title={newConversationTitle}>
            <IconButton aria-label={labels.newConversation} onClick={onNewConversation} sx={{ width: 40, height: 40, borderRadius: "4px", color: "inherit" }}>
              <Icon name="addComment" size={20} />
            </IconButton>
          </Tooltip>
          <Tooltip title={labels.moreOptions}>
            <IconButton
              aria-label={labels.moreOptions}
              aria-haspopup="menu"
              aria-expanded={Boolean(menuAnchor)}
              onClick={handlers.handleOpenMenu}
              sx={{ width: 40, height: 40, borderRadius: "4px", color: "inherit" }}
            >
              <Icon name="moreVert" size={20} />
            </IconButton>
          </Tooltip>
          <ChatListMenu
            anchorEl={menuAnchor}
            labels={labels.listMenu}
            density={density}
            listing={listing}
            onDensity={handlers.handleDensity}
            onListing={handlers.handleListing}
            onClose={handlers.handleCloseMenu}
          />
        </Box>
      </Box>

      <Box sx={{ display: "flex", gap: "8px" }}>
        {filters.map((f) => (
          <ButtonBase
            key={f}
            onClick={() => onFilter(f)}
            aria-pressed={filter === f}
            sx={{
              height: 28,
              px: "8px",
              borderRadius: "4px",
              fontSize: 12, lineHeight: "16px",
              fontWeight: 500,
              bgcolor: filter === f ? "#304A64" : "#E2E3E5",
              color: filter === f ? "#FFFFFF" : "#4A4A4A",
            }}
          >
            {labels.filters[f]}
          </ButtonBase>
        ))}
      </Box>

      {contacts.length === 0 ? (
        <Box role="status" sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", py: "24px", textAlign: "center", fontSize: 14, lineHeight: "20px", color: "#4A4A4A" }}>
          {query.trim() ? labels.listEmpty : view === "archived" ? labels.listEmptyArchived : view === "favorites" ? labels.listEmptyFavorites : labels.listEmpty}
          {query.trim() && (
            <ButtonBase onClick={onNewConversation} sx={{ minHeight: 32, px: "12px", borderRadius: "4px", border: "1px solid #304A64", color: "#304A64", fontSize: 14, fontWeight: 500 }}>
              {labels.newConversation}
            </ButtonBase>
          )}
        </Box>
      ) : view !== "all" ? (
        // Arquivadas e Favoritos: lista única, sem cabeçalhos de seção (Figma).
        <Box component="ul" sx={{ display: "flex", flexDirection: "column", gap: GAP[density], m: 0, p: 0, listStyle: "none" }}>
          {contacts.map((c) => (
            <li key={c.id}>
              <ChatListItem contact={c} selected={selectedId === c.id} density={density} showFavoriteIcon={view === "favorites"} menuLabels={labels.listItemMenu} onSelect={onSelect} onTogglePin={onTogglePin} onMarkUnread={onMarkUnread} onToggleMute={onToggleMute} onToggleArchive={onToggleArchive} />
            </li>
          ))}
        </Box>
      ) : (
        <>
          <Section section="pinned" title={labels.pinnedSection} items={pinned} collapsed={collapsed.includes("pinned")} selectedId={selectedId} density={density} menuLabels={labels.listItemMenu} onToggle={handlers.handleToggleSection} onSelect={onSelect} onTogglePin={onTogglePin} onMarkUnread={onMarkUnread} onToggleMute={onToggleMute} onToggleArchive={onToggleArchive} />
          {channelsFirst ? (
            <>
              <Section section="channels" title={labels.channelsSection} items={channels} collapsed={collapsed.includes("channels")} selectedId={selectedId} density={density} menuLabels={labels.listItemMenu} onToggle={handlers.handleToggleSection} onSelect={onSelect} onTogglePin={onTogglePin} onMarkUnread={onMarkUnread} onToggleMute={onToggleMute} onToggleArchive={onToggleArchive} />
              <Section section="direct" title={labels.directSection} items={direct} collapsed={collapsed.includes("direct")} selectedId={selectedId} density={density} menuLabels={labels.listItemMenu} onToggle={handlers.handleToggleSection} onSelect={onSelect} onTogglePin={onTogglePin} onMarkUnread={onMarkUnread} onToggleMute={onToggleMute} onToggleArchive={onToggleArchive} />
            </>
          ) : (
            <>
              <Section section="direct" title={labels.directSection} items={direct} collapsed={collapsed.includes("direct")} selectedId={selectedId} density={density} menuLabels={labels.listItemMenu} onToggle={handlers.handleToggleSection} onSelect={onSelect} onTogglePin={onTogglePin} onMarkUnread={onMarkUnread} onToggleMute={onToggleMute} onToggleArchive={onToggleArchive} />
              <Section section="channels" title={labels.channelsSection} items={channels} collapsed={collapsed.includes("channels")} selectedId={selectedId} density={density} menuLabels={labels.listItemMenu} onToggle={handlers.handleToggleSection} onSelect={onSelect} onTogglePin={onTogglePin} onMarkUnread={onMarkUnread} onToggleMute={onToggleMute} onToggleArchive={onToggleArchive} />
            </>
          )}
        </>
      )}
    </Box>
  );
}

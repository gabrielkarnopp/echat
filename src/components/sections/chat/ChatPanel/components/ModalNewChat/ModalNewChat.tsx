"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Switch from "@mui/material/Switch";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Icon from "@/components/primitives/Icon/Icon";
import FieldNewChat from "./components/FieldNewChat/FieldNewChat";
import ModalDiscardNewChat from "./components/ModalDiscardNewChat/ModalDiscardNewChat";
import SectionNewChatPagination from "./components/SectionNewChatPagination/SectionNewChatPagination";
import SectionNewChatSelected from "./components/SectionNewChatSelected/SectionNewChatSelected";
import SectionNewChatUsers from "./components/SectionNewChatUsers/SectionNewChatUsers";
import { useModalNewChat } from "./hooks/useModalNewChat";
import type { ModalNewChatProps } from "./ModalNewChat.types";

const labelSx = { pb: "8px", pr: "8px", fontSize: 14, lineHeight: "20px", letterSpacing: "0.25px", color: "text.primary" } as const;
const selectSx = { height: 40, borderRadius: "4px", fontSize: 14, letterSpacing: "0.25px", color: "text.secondary", "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E9EFF2" }, "&.Mui-focused": { outline: "none" }, "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#304A64", borderWidth: 1 } } as const;
const SelectArrow = () => (
  <Box sx={{ position: "absolute", right: 12, display: "flex", pointerEvents: "none" }}>
    <Icon name="arrowDropDown" size={24} />
  </Box>
);

export default function ModalNewChat(props: ModalNewChatProps) {
  const { open, container, compact = false } = props;
  const { labels, state, derived, handlers } = useModalNewChat(props);

  return (
    <Dialog
      open={open}
      container={container}
      onClose={handlers.handleClose}
      sx={compact ? { position: "absolute" } : undefined}
      aria-labelledby="new-chat-title"
      slotProps={{
        transition: { onExited: handlers.handleExited },
        // Altura do Figma (820px) limitada à janela: a lista de pessoas rola dentro do modal.
        paper: { sx: { width: compact ? "100%" : 851, maxWidth: compact ? "100%" : "calc(100vw - 32px)", height: compact ? "100%" : "min(820px, calc(100vh - 32px))", maxHeight: compact ? "100%" : undefined, m: 0, borderRadius: compact ? 0 : "4px", boxShadow: "0 8px 24px rgba(19, 40, 60, 0.24)" } },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: "12px", height: 48, flexShrink: 0, pl: "16px", pr: "8px", borderBottom: "1px solid #E9EFF2" }}>
        <Box id="new-chat-title" component="h2" sx={{ flex: 1, m: 0, fontSize: 16, fontWeight: 500, lineHeight: "24px", letterSpacing: "0.15px", color: "text.primary" }}>
          {labels.title}
        </Box>
        <IconButton aria-label={labels.close} onClick={handlers.handleClose} sx={{ width: 40, height: 40, borderRadius: "4px", color: "#9CB1C8" }}>
          <Icon name="close" size={24} />
        </IconButton>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", gap: "24px", pt: "24px", px: "24px", pb: compact ? "24px" : "48px" }}>
        <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", gap: "24px", overflowY: "auto", px: "1px" }}>
          <Tabs
            value={state.kind}
            onChange={handlers.handleKind}
            selectionFollowsFocus
            sx={{ minHeight: 44, flexShrink: 0, "& .MuiTabs-indicator": { height: 3, bgcolor: "primary.main" } }}
          >
            {labels.tabs.map((tab) => (
              <Tab
                key={tab.value}
                value={tab.value}
                label={tab.label}
                sx={{ minHeight: 44, px: "16px", py: "12px", fontSize: 14, fontWeight: 400, lineHeight: "20px", letterSpacing: "0.25px", color: "text.secondary", "&.Mui-selected": { fontWeight: 700, color: "text.secondary" } }}
              />
            ))}
          </Tabs>

          {/* Direta: uma coluna. Grupo e canal: formulário à esquerda e usuários à direita (Figma). */}
          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              display: "grid",
              gap: "24px",
              gridTemplateColumns: { xs: "1fr", sm: derived.isDirect || compact ? "1fr" : "1fr 1fr" },
              gridTemplateRows: { xs: "auto", sm: compact ? "auto" : "minmax(0, 1fr)" },
            }}
          >
            {!derived.isDirect && (
              <Box sx={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "24px" }}>
                <Box sx={{ display: "flex", flexDirection: "column", gap: derived.isChannel ? "16px" : "24px" }}>
                  <Box sx={{ display: "flex", flexDirection: "column" }}>
                    <Box id="new-chat-where" sx={labelSx}>
                      {labels.where}
                    </Box>
                    <Select value={state.context} onChange={(event) => handlers.handleContext(event.target.value)} labelId="new-chat-where" IconComponent={SelectArrow} sx={selectSx}>
                      {derived.contexts.map((context) => (
                        <MenuItem key={context} value={context} sx={{ fontSize: 14 }}>
                          {context}
                        </MenuItem>
                      ))}
                    </Select>
                  </Box>
                  <Box sx={{ display: "flex" }}>
                    <FieldNewChat label={labels.nameLabel} value={state.name} placeholder={labels.namePlaceholder} autoFocus onChange={handlers.handleName} />
                  </Box>
                </Box>
                <Box sx={{ display: "flex" }}>
                  <FieldNewChat label={labels.description} value={state.description} placeholder={labels.descriptionPlaceholder} multiline onChange={handlers.handleDescription} />
                </Box>
                {derived.isChannel && (
                  <Box sx={{ display: "flex", alignItems: "center", gap: "8px", fontSize: 14, lineHeight: "20px", letterSpacing: "0.25px", color: "text.primary" }}>
                    <Switch checked={state.isPublic} onChange={handlers.handleTogglePublic} inputProps={{ "aria-label": labels.isPublic }} />
                    <Box component="span" sx={{ flex: 1, minWidth: 0 }}>
                      {labels.isPublic}
                    </Box>
                  </Box>
                )}
              </Box>
            )}

            <Box sx={{ minWidth: 0, minHeight: 0, display: "flex", flexDirection: "column", gap: "16px" }}>
              <Box sx={{ display: "flex", flexWrap: compact ? "wrap" : "nowrap", gap: "16px", flexShrink: 0 }}>
                <FieldNewChat value={state.query} placeholder={labels.searchUsers} searchIcon autoFocus={derived.isDirect} onChange={(event) => handlers.handleQuery(event.target.value)} onEnter={handlers.handleSearchEnter} />
                {derived.isDirect && (
                  <Select
                    value={state.sector}
                    onChange={(event) => handlers.handleSector(event.target.value)}
                    displayEmpty
                    SelectDisplayProps={{ "aria-label": labels.sectorFilter }}
                    IconComponent={SelectArrow}
                    sx={{ ...selectSx, width: compact ? "100%" : 220, flexShrink: 0, color: "text.primary" }}
                  >
                    <MenuItem value="" sx={{ fontSize: 14 }}>
                      {labels.allSectors}
                    </MenuItem>
                    {derived.sectors.map((sector) => (
                      <MenuItem key={sector} value={sector} sx={{ fontSize: 14 }}>
                        {sector}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              </Box>

              {!derived.isDirect && derived.selectedUsers.length > 0 && (
                <SectionNewChatSelected users={derived.selectedUsers} removeLabel={labels.removeUser} listLabel={labels.selectedList} onRemove={handlers.handleRemoveUser} />
              )}

              <SectionNewChatUsers
                users={derived.users}
                selectedIds={state.selectedIds}
                multiple={!derived.isDirect}
                allSelected={derived.allSelected}
                labels={labels.users}
                onToggle={handlers.handleToggleUser}
                onToggleAll={handlers.handleToggleAll}
                onConfirm={handlers.handleConfirmUser}
              />

              <SectionNewChatPagination
                selected={labels.selected}
                perPage={labels.perPage}
                range={labels.range}
                previousLabel={labels.previous}
                nextLabel={labels.next}
                hasPrevious={derived.hasPrevious}
                hasNext={derived.hasNext}
                onPrevious={handlers.handlePrevious}
                onNext={handlers.handleNext}
              />
            </Box>
          </Box>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: "24px", flexShrink: 0 }}>
          <Button variant="outlined" color="error" onClick={handlers.handleClose} sx={{ px: "24px", fontSize: 14, letterSpacing: "0.1px" }}>
            {labels.cancel}
          </Button>
          <Button variant="contained" disabled={!derived.canSubmit} aria-describedby={labels.hint ? "new-chat-hint" : undefined} onClick={handlers.handleSubmit} sx={{ px: "24px", fontSize: 14, letterSpacing: "0.1px" }}>
            {labels.confirm}
          </Button>
          {labels.hint && (
            <Box id="new-chat-hint" component="span" sx={{ fontSize: 12, lineHeight: "16px", letterSpacing: "0.4px", color: "text.secondary" }}>
              {labels.hint}
            </Box>
          )}
        </Box>
      </Box>
      <ModalDiscardNewChat
        open={state.isConfirmingDiscard}
        title={labels.discardTitle}
        question={labels.discardQuestion}
        cancelLabel={labels.keepEditing}
        confirmLabel={labels.discard}
        onCancel={handlers.handleKeepEditing}
        onConfirm={handlers.handleDiscard}
      />
    </Dialog>
  );
}

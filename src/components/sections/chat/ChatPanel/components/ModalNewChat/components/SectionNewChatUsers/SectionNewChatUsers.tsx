import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Checkbox from "@mui/material/Checkbox";
import Icon from "@/components/primitives/Icon/Icon";
import type { SectionNewChatUsersProps } from "./SectionNewChatUsers.types";

// Tabela de pessoas: seleção única (conversa direta) ou com checkboxes (grupo/canal).
// O cabeçalho fica fixo e só as linhas rolam, para o formulário e a busca não saírem da tela.
export default function SectionNewChatUsers({ users, selectedIds, multiple, allSelected, labels, onToggle, onToggleAll, onConfirm }: SectionNewChatUsersProps) {
  const rowHeight = 64;

  return (
    <Box sx={{ flex: 1, minHeight: 150, display: "flex", flexDirection: "column", gap: "4px" }}>
      <Box sx={{ display: "flex", alignItems: "center", height: 40, flexShrink: 0, px: multiple ? "4px" : "12px", gap: "4px" }}>
        {multiple && (
          <Checkbox
            checked={allSelected}
            onChange={onToggleAll}
            icon={<Icon name="checkBoxOutlineBlank" size={24} />}
            checkedIcon={<Icon name="checkBox" size={24} />}
            inputProps={{ "aria-label": labels.selectAll }}
            sx={{ p: "8px", color: "text.primary", "&.Mui-checked": { color: "primary.main" } }}
          />
        )}
        <Box sx={{ pl: multiple ? "4px" : 0, fontSize: 14, fontWeight: 500, lineHeight: "20px", letterSpacing: "0.1px", color: "text.primary" }}>{labels.column}</Box>
        <Icon name="arrowDropDown" size={24} />
      </Box>

      <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", gap: "4px" }}>
        {users.length === 0 && <Box sx={{ py: "16px", textAlign: "center", fontSize: 14, color: "text.secondary" }}>{labels.noUsers}</Box>}

        {users.map((user) => {
          const selected = selectedIds.includes(user.id);
          return (
            <ButtonBase
              key={user.id}
              onClick={() => onToggle(user.id)}
              onDoubleClick={() => onConfirm(user.id)}
              onKeyDown={(event) => {
                // Enter numa pessoa já escolhida confirma; a primeira vez só escolhe.
                if (event.key === "Enter" && selected && !multiple) {
                  event.preventDefault();
                  onConfirm(user.id);
                }
              }}
              aria-pressed={selected}
              aria-label={labels.selectUser.replace("{name}", user.name)}
              sx={{
                display: "flex",
                justifyContent: "flex-start",
                gap: "8px",
                width: "100%",
                height: rowHeight,
                flexShrink: 0,
                p: "12px",
                pl: multiple ? "4px" : "12px",
                textAlign: "left",
                border: `1px solid ${selected ? "#0094EE" : "#E9EFF2"}`,
                borderRadius: "4px",
                bgcolor: selected ? "#E6F4FD" : "transparent",
                color: "text.primary",
                "&:hover": { bgcolor: selected ? "#E6F4FD" : "rgba(48, 74, 100, 0.08)" },
              }}
            >
              {multiple && <Icon name={selected ? "checkBox" : "checkBoxOutlineBlank"} size={24} color={selected ? "#304A64" : "#4A4A4A"} />}
              <Box sx={{ position: "relative", width: 24, height: 24, flexShrink: 0, ml: multiple ? "8px" : 0 }}>
                <Box component="img" src={user.avatar} alt="" width={24} height={24} sx={{ display: "block", borderRadius: "50%" }} />
                {user.online && (
                  <Box
                    component="span"
                    role="img"
                    aria-label={labels.online}
                    sx={{ position: "absolute", right: -2, bottom: -2, width: 9, height: 9, borderRadius: "50%", bgcolor: "#28AF5A", border: "1px solid #FFFFFF" }}
                  />
                )}
              </Box>
              <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
                <Box component="span" sx={{ fontSize: 14, lineHeight: "20px", letterSpacing: "0.25px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {user.name}
                </Box>
                {!multiple && (
                  <Box component="span" sx={{ fontSize: 12, lineHeight: "16px", letterSpacing: "0.4px", color: "text.secondary", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {user.role} · {user.sector}
                  </Box>
                )}
              </Box>
            </ButtonBase>
          );
        })}
      </Box>
    </Box>
  );
}

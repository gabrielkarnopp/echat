import Box from "@mui/material/Box";
import InputBase from "@mui/material/InputBase";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Icon from "@/components/primitives/Icon/Icon";
import ChatSearchIllustration from "../ChatSearch/components/ChatSearchIllustration/ChatSearchIllustration";
import ChatSidePanel from "../ChatSidePanel/ChatSidePanel";
import ChatSidePanelHeader from "../ChatSidePanelHeader/ChatSidePanelHeader";
import { CHAT_FILE_TYPES, useChatFiles } from "./hooks/useChatFiles";
import type { ChatFileType, ChatLabels, ChatMenuAction } from "../../ChatPanel.types";

interface ChatFilesProps {
  labels: ChatLabels;
  onClose: () => void;
  onSwitchPanel: (action: ChatMenuAction) => void;
}

export default function ChatFiles({ labels, onClose, onSwitchPanel }: ChatFilesProps) {
  const text = labels.filesPanel;
  const { query, type, files, handlers } = useChatFiles();
  return (
    <ChatSidePanel label={text.title} onClose={onClose}>
      <ChatSidePanelHeader labels={labels} title={text.title} closeLabel={text.close} onClose={onClose} onSwitchPanel={onSwitchPanel} />

      <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: "16px", display: "flex", flexDirection: "column", gap: "16px" }}>
        <Box sx={{ display: "flex", gap: "8px", alignItems: "flex-start", flexShrink: 0 }}>
          <Box sx={{ width: 248, height: 40, boxSizing: "border-box", flexShrink: 0, display: "flex", alignItems: "center", gap: "12px", px: "8px", py: "4px", border: "1px solid #E9EFF2", borderRadius: "4px", color: "#4A4A4A", "&:focus-within": { borderColor: "primary.main" } }}>
            <Icon name="search" size={24} />
            <InputBase
              value={query}
              onChange={(e) => handlers.handleQuery(e.target.value)}
              placeholder={text.placeholder}
              inputProps={{ "aria-label": text.placeholder }}
              sx={{ flex: 1, minWidth: 0, fontSize: 14, lineHeight: "20px", letterSpacing: "0.25px", "&.Mui-focused": { outline: "none" }, "& input::placeholder": { color: "#6B6B6B", opacity: 1 } }}
            />
          </Box>
          <Select
            value={type}
            onChange={(e) => handlers.handleType(e.target.value as ChatFileType)}
            inputProps={{ "aria-label": text.types[type] }}
            sx={{
              flex: 1,
              minWidth: 0,
              height: 40,
              fontSize: 14, lineHeight: "20px",
              letterSpacing: "0.25px",
              color: "#666666",
              "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E9EFF2" },
              "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#E9EFF2" },
              "&.Mui-focused": { outline: "none" },
              "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#304A64", borderWidth: 1 },
            }}
          >
            {CHAT_FILE_TYPES.map((item) => (
              <MenuItem key={item} value={item} sx={{ fontSize: 14 }}>
                {text.types[item]}
              </MenuItem>
            ))}
          </Select>
        </Box>

        {files.length === 0 && (
          <Box sx={{ m: "auto", display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
            <ChatSearchIllustration />
            <Box component="p" sx={{ m: 0, fontSize: 16, lineHeight: "24px", color: "#000000", textAlign: "center" }}>
              {text.empty}
            </Box>
          </Box>
        )}
      </Box>
    </ChatSidePanel>
  );
}

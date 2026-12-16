import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Icon from "@/components/primitives/Icon/Icon";
import type { HomeTab, HomeTabId } from "../../PageHome.types";

interface SectionHeaderProps {
  logo: string;
  logoClient: string;
  workspace: string;
  welcome: string;
  userName: string;
  openChat: string;
  tabs: HomeTab[];
  activeTab: HomeTabId;
  onTabChange: (id: HomeTabId) => void;
  isChatOpen: boolean;
  onToggleChat: () => void;
}

export default function SectionHeader({ logo, logoClient, workspace, welcome, userName, openChat, tabs, activeTab, onTabChange, isChatOpen, onToggleChat }: SectionHeaderProps) {
  const compact = activeTab === "echat";

  return (
    <Box
      component="header"
      sx={{
        height: compact ? 40 : 281,
        color: "#FFFFFF",
        background: "linear-gradient(180deg, #13283C 0%, #1B3350 60%, #243F5C 100%)",
        borderBottomRightRadius: compact ? 0 : 24,
        px: "41px",
        position: "relative",
      }}
    >
      {/* Barra superior */}
      <Box sx={{ position: "absolute", top: 0, left: 25, right: 22, height: compact ? 40 : 45, display: "flex", alignItems: "center", gap: "16px" }}>
        <Box sx={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
          <Box component="span" sx={{ fontSize: 9 }}>{logo}</Box>
          <Box component="span" sx={{ fontFamily: "Montserrat, var(--font-red-hat-display), sans-serif", fontSize: 20, fontWeight: 700, letterSpacing: 0.5 }}>{logoClient}</Box>
        </Box>
        {!compact && <Box component="span" sx={{ fontSize: 12, mt: "10px" }}>{workspace}</Box>}
        {compact && (
          <Box role="tablist" sx={{ display: "flex", alignSelf: "stretch", ml: "56px" }}>
            {tabs.filter((tab) => tab.id === "widgets" || tab.id === "activities" || tab.id === "echat").map((tab) => (
              <Box
                key={tab.id}
                component="button"
                type="button"
                role="tab"
                aria-selected={tab.id === activeTab}
                onClick={() => onTabChange(tab.id)}
                sx={{ all: "unset", cursor: "pointer", boxSizing: "border-box", height: 37, px: "16px", display: "flex", alignItems: "center", fontSize: 14, fontWeight: tab.id === activeTab ? 700 : 400, borderBottom: tab.id === activeTab ? "3px solid #FFFFFF" : "3px solid transparent" }}
              >
                {tab.label}
              </Box>
            ))}
          </Box>
        )}
        <Box sx={{ flex: 1 }} />
        <Box sx={{ display: "flex", alignItems: "center", gap: "32px" }}>
          <Icon name="unfold" size={20} />
          <Icon name="bell" size={20} />
          <ButtonBase
            onClick={onToggleChat}
            aria-label={openChat}
            aria-pressed={isChatOpen}
            sx={{ width: 32, height: 32, borderRadius: "4px", opacity: isChatOpen ? 0.7 : 1 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/echat-icon.png" alt="" width={16} height={20} />
          </ButtonBase>
          <Box sx={{ width: "1px", height: 16, bgcolor: "rgba(255,255,255,0.4)" }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/elleven.svg" alt="elleven" width={78} height={17} />
        </Box>
      </Box>

      {!compact && (
      <>
      <Box sx={{ pt: "86px", fontSize: 24, display: "flex", alignItems: "center", gap: "12px" }}>
        <Box component="h1" sx={{ m: 0, fontSize: 24, fontWeight: 300, lineHeight: "32px" }}>
          {welcome} <Box component="span" sx={{ fontWeight: 600 }}>{userName}</Box>
        </Box>
        <span aria-hidden>👋</span>
      </Box>

      <Box sx={{ position: "absolute", left: 41, right: 41, bottom: 84, display: "flex", alignItems: "flex-end", justifyContent: "space-between", borderBottom: "1px solid rgba(255,255,255,0.2)" }}>
        <Box role="tablist" sx={{ display: "flex" }}>
          {tabs.map((tab) => (
            <Box
              key={tab.id}
              component="button"
              type="button"
              role="tab"
              aria-selected={tab.id === activeTab}
              onClick={() => onTabChange(tab.id)}
              sx={{ all: "unset", cursor: "pointer", boxSizing: "border-box", height: 45, px: "16px", display: "flex", alignItems: "center", fontSize: 16, fontWeight: tab.id === activeTab ? 700 : 400, borderBottom: tab.id === activeTab ? "3px solid #FFFFFF" : "3px solid transparent" }}
            >
              {tab.label}
            </Box>
          ))}
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: "24px", pb: "10px" }}>
          <Icon name="apps" size={20} />
        </Box>
      </Box>
      </>
      )}
    </Box>
  );
}

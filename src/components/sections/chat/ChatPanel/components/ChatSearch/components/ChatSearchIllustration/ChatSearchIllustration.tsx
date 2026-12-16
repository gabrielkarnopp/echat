import Box from "@mui/material/Box";

const BASE = "/images/search-empty";

// Ilustração "undraw file-search" do Figma (229,307 x 140), montada com as peças originais.
const rotated = { position: "absolute", display: "flex", alignItems: "center", justifyContent: "center" } as const;

export default function ChatSearchIllustration() {
  return (
    <Box aria-hidden sx={{ position: "relative", width: 229.307, height: 140, flexShrink: 0, overflow: "hidden" }}>
      {/* eslint-disable @next/next/no-img-element */}
      <img src={`${BASE}/group200.svg`} alt="" style={{ position: "absolute", inset: "0 45.24% 4.15% 0", width: "54.76%", height: "95.85%" }} />
      <Box sx={{ ...rotated, inset: "2.82% 0 0 45.65%" }}>
        <img src={`${BASE}/group198.svg`} alt="" width={103.954} height={118.393} style={{ flex: "none", transform: "rotate(11deg)" }} />
      </Box>
      <img src={`${BASE}/path3140.svg`} alt="" style={{ position: "absolute", inset: "75.41% 33.58% 6.33% 49.7%", width: "16.72%", height: "18.26%" }} />
      <img src={`${BASE}/path3141.svg`} alt="" style={{ position: "absolute", inset: "54.1% 46.6% 13.86% 33.84%", width: "19.56%", height: "32.04%" }} />
      <Box sx={{ ...rotated, inset: "54.1% 46.82% 14.2% 33.84%" }}>
        <img src={`${BASE}/ellipse44.svg`} alt="" width={34.9} height={34.9} style={{ flex: "none", transform: "rotate(19deg)" }} />
      </Box>
      {/* eslint-enable @next/next/no-img-element */}
    </Box>
  );
}

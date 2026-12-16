// Sondagem exploratória: lista os controles acessíveis de cada tela do chat (página cheia).
const { chromium } = require("@playwright/test");
const BASE = process.env.ECHAT_URL || "http://localhost:3000";
(async () => {
  let b; try { b = await chromium.launch({ channel: "msedge" }); } catch { b = await chromium.launch(); }
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.getByRole("tab", { name: "eChat" }).or(p.getByText("eChat", { exact: true }).first()).first().click();
  await p.waitForTimeout(600);
  const dump = (label) => p.evaluate((label) => {
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const name = (e) => (e.getAttribute("aria-label") || e.getAttribute("placeholder") || e.innerText || e.getAttribute("title") || "").replace(/\s+/g, " ").trim().slice(0, 40);
    const els = Array.from(document.querySelectorAll("button,[role=button],[role=tab],input,textarea,[contenteditable=true],a,[role=menuitem],[role=checkbox],[role=switch]")).filter(vis);
    return { label, total: els.length, items: els.map((e) => { const r = e.getBoundingClientRect(); return `${e.tagName.toLowerCase()}${e.getAttribute("role") ? "[" + e.getAttribute("role") + "]" : ""} "${name(e)}" ${Math.round(r.width)}x${Math.round(r.height)}`; }) };
  }, label);
  console.log(JSON.stringify(await dump("lista sem conversa"), null, 1));
  await p.getByText("Fernando Antonio Moura Mendes N...").first().click();
  await p.waitForTimeout(500);
  console.log(JSON.stringify(await dump("conversa aberta"), null, 1));
  await p.screenshot({ path: "scripts/grupo-focal-echat/rodada-telas/_sonda-conversa.png" });
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

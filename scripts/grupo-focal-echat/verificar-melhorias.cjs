// Verifica no navegador as melhorias aplicadas depois do grupo focal (rodada 1 -> 2).
// Uso: com `npm run dev` ativo, `node scripts/grupo-focal-echat/verificar-melhorias.cjs`. Saída: verificacao-melhorias.json + capturas r2-*.png.
const { chromium } = require("@playwright/test");
const fs = require("fs");
const path = require("path");

const OUT = __dirname;
const BASE = process.env.ECHAT_URL || "http://localhost:3000";
const res = {};
const check = (nome, ok, detalhe) => { res[nome] = { ok: !!ok, ...(detalhe !== undefined ? { detalhe } : {}) }; console.log(ok ? "OK  " : "FALHA", nome, detalhe !== undefined ? JSON.stringify(detalhe) : ""); };

async function launch() {
  try { return await chromium.launch({ channel: "msedge" }); } catch { return chromium.launch(); }
}
const dialog = (p) => p.getByRole("dialog");
const openEchat = async (p) => {
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.getByRole("tab", { name: "eChat" }).or(p.getByText("eChat", { exact: true }).first()).first().click();
  await p.waitForTimeout(500);
};
const openModal = async (p) => { await p.getByRole("button", { name: "Nova conversa" }).first().click(); await dialog(p).waitFor(); await p.waitForTimeout(350); };
const confirmBtn = (p) => dialog(p).getByRole("button", { name: /^(Iniciar conversa|Selecionar)$/ });

const geometry = (p) => p.evaluate(() => {
  const d = document.querySelector('[role="dialog"]');
  const confirm = Array.from(d.querySelectorAll("button")).find((b) => /^(Iniciar conversa|Selecionar)$/.test(b.textContent.trim()));
  const pag = Array.from(d.querySelectorAll("*")).find((e) => e.children.length === 0 && /registros? selecionados?/.test(e.textContent));
  const scrollers = Array.from(d.querySelectorAll("*")).filter((e) => getComputedStyle(e).overflowY === "auto" && e.scrollHeight > 0);
  const body = scrollers[0];
  const rowsScroller = scrollers.find((e) => e.querySelector('button[aria-pressed]'));
  const rows = Array.from(d.querySelectorAll("button[aria-pressed]"));
  const rr = rowsScroller?.getBoundingClientRect();
  const rowsVisible = rows.filter((r) => { const b = r.getBoundingClientRect(); return rr && b.top >= rr.top - 1 && b.bottom <= rr.bottom + 1; }).length;
  return {
    modalH: Math.round(d.closest(".MuiDialog-paper").getBoundingClientRect().height),
    confirmVisible: confirm ? confirm.getBoundingClientRect().bottom <= innerHeight : null,
    paginationVisible: pag ? pag.getBoundingClientRect().bottom <= innerHeight && pag.getBoundingClientRect().top >= 0 : null,
    bodyScrolls: body ? body.scrollHeight > body.clientHeight + 1 : null,
    bodyScroll: body ? { clientH: body.clientHeight, scrollH: body.scrollHeight } : null,
    linhasVisiveisNaLista: rowsVisible,
  };
});

(async () => {
  const b = await launch();

  // ---------- Geometria (problema A2) ----------
  {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p); await openModal(p);
    const d = dialog(p);
    const direta = await geometry(p);
    await p.screenshot({ path: path.join(OUT, "r2-direta-1366x768.png") });
    await d.getByRole("tab", { name: "Grupo" }).click(); await p.waitForTimeout(300);
    const grupo = await geometry(p);
    await p.screenshot({ path: path.join(OUT, "r2-grupo-1366x768.png") });
    await d.getByRole("tab", { name: "Canal" }).click(); await p.waitForTimeout(300);
    const canal = await geometry(p);
    await p.screenshot({ path: path.join(OUT, "r2-canal-1366x768.png") });
    res.geometria1366 = { direta, grupo, canal };
    check("A2 direta 1366: paginação e botão visíveis sem rolar", direta.paginationVisible && direta.confirmVisible, direta);
    check("A2 grupo 1366: botão visível e a lista mostra ao menos 2 linhas", grupo.confirmVisible && grupo.linhasVisiveisNaLista >= 2, grupo);
    check("A2 canal 1366: botão visível e a lista mostra ao menos 2 linhas", canal.confirmVisible && canal.linhasVisiveisNaLista >= 2, canal);
    // Seletor "Onde" escondido (só há um contexto) e setas decorativas removidas
    const combos = await d.getByRole("combobox").count();
    check("Figma: 'Onde' sempre visível; filtro de setor só na conversa direta", combos === 1, { comboboxes: combos });
    const texto = await d.innerText();
    check("Figma: coluna 'Usuários' (sem 'Gerente')", !texto.includes("Gerente") && texto.includes("Usuários"));
    await p.close();
  }

  // ---------- Notebook alto e monitor grande ----------
  {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
    await openEchat(p); await openModal(p);
    const g = await geometry(p);
    check("1920: conversa direta com paginação e botão visíveis", g.paginationVisible && g.confirmVisible, g);
    await p.screenshot({ path: path.join(OUT, "r2-direta-1920x1080.png") });
    await p.close();
  }

  // ---------- Botão de entrada, atalho e foco ----------
  {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await openEchat(p);
    const btn = p.getByRole("button", { name: "Nova conversa" }).first();
    const box = await btn.boundingBox();
    check("B1 botão de entrada com 40px", Math.round(box.width) >= 40 && Math.round(box.height) >= 40, { w: Math.round(box.width), h: Math.round(box.height) });
    await btn.hover(); await p.waitForTimeout(700);
    const tip = await p.getByRole("tooltip").innerText().catch(() => "");
    check("B1 tooltip ao passar o mouse mostra o atalho", /Nova conversa.*Alt\+N/.test(tip), tip);
    await p.mouse.move(700, 500); await p.waitForTimeout(300);
    // foco por teclado: Tab até o botão (o tooltip do MUI só abre em foco-visível)
    await p.getByPlaceholder("Buscar pessoas e conversas").focus();
    await p.keyboard.press("Tab"); await p.waitForTimeout(700);
    const tipTeclado = await p.getByRole("tooltip").innerText().catch(() => "");
    check("B1 tooltip ao focar por teclado mostra o atalho", /Nova conversa.*Alt\+N/.test(tipTeclado), tipTeclado);

    await p.mouse.click(700, 500); // tira o foco do botão
    await p.keyboard.press("Alt+n"); await p.waitForTimeout(500);
    check("M-teclado: Alt+N abre o modal", (await dialog(p).count()) === 1);

    const foco = await p.evaluate(() => document.activeElement?.getAttribute("aria-label") || document.activeElement?.tagName);
    check("M-teclado: foco inicial na busca", foco === "Buscar por usuários", foco);

    // Enter na busca com um único resultado inicia a conversa
    await p.keyboard.type("Diego"); await p.waitForTimeout(200);
    await p.keyboard.press("Enter"); await p.waitForTimeout(600);
    check("M-teclado: Enter na busca com um resultado inicia a conversa", (await dialog(p).count()) === 0);
    check("M-teclado: conversa criada aparece aberta", (await p.getByText("Diego Spiegelberg Zuge").count()) > 0);

    // duplo clique
    await openModal(p);
    await dialog(p).getByRole("button", { name: /^Selecionar Eduarda/ }).dblclick(); await p.waitForTimeout(500);
    check("M-teclado: duplo clique na pessoa inicia a conversa", (await dialog(p).count()) === 0);

    // Enter numa pessoa já escolhida
    await openModal(p);
    const row = dialog(p).getByRole("button", { name: /^Selecionar Felipe/ });
    await row.focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(250);
    const aindaAberto = (await dialog(p).count()) === 1;
    await p.keyboard.press("Enter"); await p.waitForTimeout(500);
    check("M-teclado: 1º Enter escolhe e 2º Enter confirma", aindaAberto && (await dialog(p).count()) === 0, { aindaAbertoAposPrimeiro: aindaAberto });

    // setas trocam de aba
    await openModal(p);
    await dialog(p).getByRole("tab", { name: "Conversa direta" }).focus();
    await p.keyboard.press("ArrowRight"); await p.waitForTimeout(250);
    check("B3 seta → troca a aba (selectionFollowsFocus)", (await dialog(p).getByRole("tab", { name: "Grupo" }).getAttribute("aria-selected")) === "true");
    // foco no nome ao ir para grupo
    const focoNome = await p.evaluate(() => document.activeElement?.getAttribute("aria-label"));
    res.focoAoTrocarParaGrupo = focoNome;
    await p.close();
  }

  // ---------- Botão explica o que falta e leva o nome da ação ----------
  {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await openEchat(p); await openModal(p);
    const d = dialog(p);
    let btn = confirmBtn(p);
    let dica = await d.locator("#new-chat-hint").innerText().catch(() => "");
    check("A3 direta: botão 'Iniciar conversa' desabilitado com dica", (await btn.isDisabled()) && dica.length > 0 && (await btn.getAttribute("aria-describedby")) === "new-chat-hint", dica);
    await p.screenshot({ path: path.join(OUT, "r2-dica-botao.png") });
    await d.getByRole("tab", { name: "Grupo" }).click();
    btn = confirmBtn(p);
    dica = await d.locator("#new-chat-hint").innerText().catch(() => "");
    check("A3 grupo sem nome: botão 'Selecionar' e dica pede o nome", (await btn.textContent()).trim() === "Selecionar" && /nome/i.test(dica), dica);
    await d.getByPlaceholder("Inserir nome").fill("Retenção Sul");
    dica = await d.locator("#new-chat-hint").innerText().catch(() => "");
    check("A3 grupo com nome e sem pessoas: dica pede pessoas", /pessoa/i.test(dica), dica);
    await d.getByRole("tab", { name: "Canal" }).click();
    check("A3 canal: botão 'Selecionar'", (await confirmBtn(p).textContent()).trim() === "Selecionar");
    await p.close();
  }

  // ---------- Seleção: contador, chips, manter ao trocar, descartar ----------
  {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await openEchat(p); await openModal(p);
    const d = dialog(p);
    await d.getByRole("tab", { name: "Grupo" }).click();
    await d.getByPlaceholder("Inserir nome").fill("Retenção Sul");
    for (const n of ["Ana", "Bruno", "Camila"]) await d.getByRole("button", { name: new RegExp("^Selecionar " + n) }).click();
    const txt = await d.innerText();
    check("M3 rodapé '3 registros selecionados'", txt.includes("3 registros selecionados"));
    const chips = await d.locator(".MuiChip-root:visible").count();
    check("M3 chips dos 3 escolhidos", chips === 3, { chips });
    await p.screenshot({ path: path.join(OUT, "r2-chips.png") });
    await d.getByRole("img", { name: "Remover Camila Duarte" }).click();
    check("M3 remover pelo chip desmarca a pessoa", (await d.locator(".MuiChip-root:visible").count()) === 2);

    await d.getByRole("tab", { name: "Canal" }).click();
    await d.getByRole("tab", { name: "Grupo" }).click();
    const mantidas = await d.getByRole("button", { pressed: true }).count();
    const nome = await d.getByPlaceholder("Inserir nome").inputValue();
    check("M2 trocar Grupo↔Canal mantém nome e seleção", mantidas === 2 && nome === "Retenção Sul", { selecionados: mantidas, nome });

    // descartar: Esc com dados pede confirmação
    await p.keyboard.press("Escape"); await p.waitForTimeout(400);
    const alerta = d.getByRole("alert");
    check("M1 Esc com dados pede confirmação em vez de fechar", (await dialog(p).count()) === 1 && (await alerta.count()) === 1, await alerta.innerText().catch(() => ""));
    await p.screenshot({ path: path.join(OUT, "r2-descartar.png") });
    await d.getByRole("button", { name: "Continuar editando" }).click();
    check("M1 'Continuar editando' preserva o formulário", (await d.getByPlaceholder("Inserir nome").inputValue()) === "Retenção Sul");
    await p.keyboard.press("Escape"); await p.waitForTimeout(300);
    await d.getByRole("button", { name: "Descartar" }).click(); await p.waitForTimeout(600);
    check("M1 'Descartar' fecha o modal", (await dialog(p).count()) === 0);
    await openModal(p);
    await d.getByRole("tab", { name: "Grupo" }).click();
    check("M1 após descartar o formulário volta vazio", (await d.getByPlaceholder("Inserir nome").inputValue()) === "");

    // vazio fecha direto
    await p.keyboard.press("Escape"); await p.waitForTimeout(500);
    check("M1 sem dados, Esc fecha direto", (await dialog(p).count()) === 0);
    await p.close();
  }

  // ---------- Membros do grupo criado (A1) ----------
  {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await openEchat(p); await openModal(p);
    const d = dialog(p);
    await d.getByRole("tab", { name: "Canal" }).click();
    await d.getByPlaceholder("Inserir nome").fill("Queda de fibra - Zona Sul");
    await d.getByPlaceholder("Digite uma descrição...").fill("Acompanhamento do incidente");
    await d.getByRole("button", { name: /^Selecionar Ana/ }).click();
    await d.getByRole("button", { name: /^Selecionar Bruno/ }).click();
    await confirmBtn(p).click(); await p.waitForTimeout(800);
    const cab = await p.getByText(/\d+ membros/).first().innerText();
    check("A1 cabeçalho mostra 3 membros (criador + 2 escolhidos)", cab.startsWith("3 "), cab);
    // abre detalhes do grupo
    await p.getByRole("button", { name: /mais|opções|menu/i }).last().click().catch(() => {});
    await p.waitForTimeout(300);
    await p.getByRole("menuitem", { name: /dados|usuário|detalhes/i }).first().click().catch(() => {});
    await p.waitForTimeout(500);
    const pagina = await p.innerText("body");
    const nomes = ["Ana Beatriz Lima", "Bruno Carvalho"].every((n) => pagina.includes(n));
    const semPadrao = !pagina.includes("Angelica Moreira Pereira");
    check("A1 detalhes listam os escolhidos e não a lista padrão", nomes && semPadrao, { nomes, semPadrao });
    await p.screenshot({ path: path.join(OUT, "r2-detalhes-grupo.png") });
    await p.close();
  }

  // ---------- Setor, cargo e presença (M6) e contraste (B2) ----------
  {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await openEchat(p); await openModal(p);
    const d = dialog(p);
    const linha = await d.getByRole("button", { name: /^Selecionar Bruno/ }).innerText();
    check("M6 linha mostra cargo e setor", /Especialista N2\s*·\s*Fibra/.test(linha), linha.replace(/\n/g, " | "));
    check("M6 há indicador de presença online", (await d.getByRole("img", { name: "Online" }).count()) > 0);
    await d.getByRole("combobox", { name: "Filtrar por setor" }).click();
    await p.getByRole("option", { name: "Fibra" }).click(); await p.waitForTimeout(250);
    const linhas = await d.getByRole("button", { name: /^Selecionar / }).count();
    check("M6 filtro por setor 'Fibra' reduz a lista (4 pessoas)", linhas === 4, { linhas });
    await p.screenshot({ path: path.join(OUT, "r2-setor.png") });

    const ratio = await p.evaluate(() => {
      const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
      const el = document.querySelector('[role="dialog"] input[placeholder="Buscar por usuários"]');
      const fg = getComputedStyle(el, "::placeholder").color.match(/[\d.]+/g).map(Number).slice(0, 3);
      const L1 = lum(fg), L2 = lum([255, 255, 255]);
      return Math.round(((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)) * 100) / 100;
    });
    check("B2 placeholder com contraste >= 4,5:1", ratio >= 4.5, ratio);
    await p.close();
  }

  fs.writeFileSync(path.join(OUT, "verificacao-melhorias.json"), JSON.stringify(res, null, 2));
  const falhas = Object.entries(res).filter(([, v]) => v && typeof v === "object" && v.ok === false);
  console.log(`\n${Object.keys(res).filter((k) => res[k] && typeof res[k] === "object" && "ok" in res[k]).length - falhas.length} ok, ${falhas.length} falha(s)`);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

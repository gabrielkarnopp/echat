// Rodada "telas do chat": coleta medidas e capturas reais da lista, conversa, compositor, painéis laterais e painel flutuante.
// Uso: com `npm run dev` ativo, `node scripts/grupo-focal-echat/rodada-telas/coletar-evidencias.cjs`.
// Saída: medidas.json + capturas NN-*.png nesta pasta. Cada cenário é isolado: se um falhar, o erro vai para o JSON e o resto segue.
const { chromium } = require("@playwright/test");
const fs = require("fs");
const path = require("path");

const OUT = __dirname;
const BASE = process.env.ECHAT_URL || "http://localhost:3000";
const med = {};

async function launch() {
  try { return await chromium.launch({ channel: "msedge" }); } catch { return chromium.launch(); }
}
async function step(nome, fn) {
  try { med[nome] = await fn(); console.log("ok  ", nome); }
  catch (e) { med[nome] = { erro: String(e.message).split("\n")[0] }; console.error("ERRO", nome, med[nome].erro); }
}
const shot = (p, name) => p.screenshot({ path: path.join(OUT, name) });
const wait = (p, ms = 300) => p.waitForTimeout(ms);

// ---------- helpers de página ----------
async function openEchat(p) {
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.getByRole("tab", { name: "eChat" }).first().click();
  await wait(p, 600);
}
const item = (p, nome) => p.getByRole("button", { name: new RegExp(nome) }).first();
const openChat = async (p, nome) => { await item(p, nome).click(); await wait(p, 400); };
const textarea = (p) => p.getByPlaceholder("Digite uma mensagem…").first();
const msgs = (p) => p.locator("[data-message-id]");

// Contraste WCAG de um texto (nó de texto próprio) ou ícone (cor herdada, com `up` ancestrais), contra o fundo opaco mais próximo.
// Considera a opacidade do ::placeholder, que o MUI aplica por padrão.
const contrast = (p, { sel, text, up = 0, placeholder }) =>
  p.evaluate(({ sel, text, up, placeholder }) => {
    const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const parse = (s) => (s.match(/[\d.]+/g) || []).map(Number);
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] === undefined || c[3] > 0.9)) return c.slice(0, 3); } return [255, 255, 255]; };
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const own = (e) => Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim().startsWith(text));
    let el = Array.from(document.querySelectorAll(sel)).filter(vis).find((e) => !text || own(e));
    if (!el) return null;
    for (let i = 0; i < up; i++) el = el.parentElement;
    const st = getComputedStyle(el, placeholder ? "::placeholder" : null);
    const fg = parse(st.color).slice(0, 3), bg = bgOf(el);
    const a = placeholder ? parseFloat(st.opacity) : 1;
    const mix = fg.map((c, i) => Math.round(c * a + bg[i] * (1 - a)));
    const L1 = lum(mix), L2 = lum(bg);
    return { ratio: Math.round(((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)) * 100) / 100, fg: st.color, opacidade: a, bg: `rgb(${bg.join(",")})`, tamanho: st.fontSize };
  }, { sel, text, up, placeholder });

// Alvos interativos visíveis com menos de 24px em algum lado (WCAG 2.2, 2.5.8; medida bruta, sem a exceção por espaçamento).
const pequenos = (p, rootSel) =>
  p.evaluate((rootSel) => {
    const root = rootSel ? document.querySelector(rootSel) : document;
    if (!root) return null;
    const nome = (e) => (e.getAttribute("aria-label") || e.getAttribute("placeholder") || e.innerText || e.tagName).replace(/\s+/g, " ").trim().slice(0, 28);
    const out = {};
    root.querySelectorAll("button,[role=button],[role=tab],[role=menuitem],[role=option],a,input,textarea,[role=separator][tabindex]").forEach((e) => {
      const r = e.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      if (r.width < 24 || r.height < 24) { const k = nome(e); out[k] = `${Math.round(r.width)}x${Math.round(r.height)}`; }
    });
    return out;
  }, rootSel);

// Textos com fonte menor que 12px (agrupados por tamanho).
const fontesPequenas = (p, rootSel) =>
  p.evaluate((rootSel) => {
    const root = rootSel ? document.querySelector(rootSel) : document.body;
    const out = {};
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const t = n.textContent.trim(); if (!t) continue;
      const e = n.parentElement; const r = e.getBoundingClientRect(); if (r.width === 0) continue;
      const s = parseFloat(getComputedStyle(e).fontSize);
      if (s < 12) { out[s] = out[s] || { n: 0, ex: [] }; out[s].n++; if (out[s].ex.length < 3) out[s].ex.push(t.slice(0, 26)); }
    }
    return out;
  }, rootSel);

// Paradas de Tab (rótulos) a partir do elemento focado.
async function tabStops(p, max, stopAt) {
  const out = [];
  for (let i = 0; i < max; i++) {
    await p.keyboard.press("Tab");
    const lab = await p.evaluate(() => { const a = document.activeElement; return (a.getAttribute("aria-label") || a.getAttribute("placeholder") || a.innerText || a.tagName).replace(/\s+/g, " ").trim().slice(0, 30); });
    out.push(lab);
    if (stopAt && lab === stopAt) break;
  }
  return out;
}

// Mudou algo visível depois do clique? (HTML/texto da página sem tooltips + menus/diálogos/listas/inputs de arquivo)
const snapshot = (p) => p.evaluate(() => {
  const c = document.body.cloneNode(true);
  c.querySelectorAll(".MuiTooltip-popper,[role=tooltip],.MuiTouchRipple-root").forEach((e) => e.remove());
  return { t: c.innerText.replace(/\s+/g, " ").length, o: document.querySelectorAll("[role=menu],[role=listbox],[role=alert],[role=status],.MuiPopover-root,.MuiSnackbar-root").length, d: document.querySelectorAll("[role=dialog]").length, f: document.querySelectorAll("input[type=file]").length };
});
async function semEfeito(p, locator) {
  const a = await snapshot(p);
  await locator.click({ force: true });
  await wait(p, 400);
  const b = await snapshot(p);
  await p.keyboard.press("Escape");
  await p.mouse.move(5, 5);
  return JSON.stringify(a) === JSON.stringify(b);
}
// Contêiner que rola as mensagens (ancestral com overflow-y auto) e se a última mensagem está dentro da área visível.
const rolagem = (p) => p.evaluate(() => {
  const ms = document.querySelectorAll("[data-message-id]");
  let e = ms[0]; while (e && getComputedStyle(e).overflowY !== "auto") e = e.parentElement;
  if (!e) return null;
  const last = ms[ms.length - 1].getBoundingClientRect(), box = e.getBoundingClientRect();
  return { scrollTop: Math.round(e.scrollTop), max: Math.round(e.scrollHeight - e.clientHeight), rolavel: e.scrollHeight > e.clientHeight + 1, noFim: e.scrollTop >= e.scrollHeight - e.clientHeight - 2, ultimaVisivel: last.bottom <= box.bottom + 1 && last.top >= box.top - 1 };
});

(async () => {
  const b = await launch();

  // ============ 1) LISTA DE CONVERSAS ============
  await step("lista", async () => {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p);
    const r = {};
    r.itens = await p.getByRole("button", { name: /\d{2}h\d{2}/ }).count();
    r.fontes = await fontesPequenas(p);
    r.alvosPequenos = await pequenos(p);
    r.contraste = {
      placeholderBusca: await contrast(p, { sel: "input", placeholder: true }),
      hora: await contrast(p, { sel: "span", text: "10h30" }),
      previa: await contrast(p, { sel: "span", text: "tesss" }),
      secao: await contrast(p, { sel: "div", text: "Diretas" }),
      filtroInativo: await contrast(p, { sel: "button", text: "Não lidas" }),
      iconeBusca: await contrast(p, { sel: "input[placeholder='Buscar pessoas e conversas']", up: 2 }),
    };
    // Filtros
    await p.getByRole("button", { name: "Não lidas" }).click(); await wait(p, 200);
    r.naoLidas = await p.getByRole("button", { name: /\d{2}h\d{2}/ }).count();
    await p.getByRole("button", { name: "Menções" }).click(); await wait(p, 200);
    r.mencoes = await p.getByRole("button", { name: /\d{2}h\d{2}/ }).count();
    await p.getByRole("button", { name: "Todas" }).click();
    // Busca
    const busca = p.getByPlaceholder("Buscar pessoas e conversas");
    await busca.fill("zzz"); await wait(p, 250);
    const regiao = await p.evaluate(() => (document.querySelector("input[placeholder='Buscar pessoas e conversas']").closest("div[class*=MuiBox]").parentElement.parentElement.innerText || "").replace(/\s+/g, " ").trim());
    r.buscaSemResultado = { itens: await p.getByRole("button", { name: /\d{2}h\d{2}/ }).count(), textoDaLista: regiao.slice(0, 160) };
    await shot(p, "01-lista-busca-vazia.png");
    await busca.fill("daily"); await wait(p, 250);
    r.buscaPorConteudo = await p.getByRole("button", { name: /\d{2}h\d{2}/ }).count();
    await busca.fill("");
    // Menu "Mais opções" da lista e cabeçalho de seção recolhível
    await p.getByRole("button", { name: "Mais opções" }).first().click(); await wait(p, 300);
    r.maisOpcoesDaLista = { abriuMenu: (await p.getByRole("menu").count()) > 0 };
    await p.keyboard.press("Escape");
    const antes = await p.getByRole("button", { name: /\d{2}h\d{2}/ }).count();
    await p.getByText("Diretas", { exact: true }).click(); await wait(p, 300);
    r.secaoRecolhe = (await p.getByRole("button", { name: /\d{2}h\d{2}/ }).count()) !== antes;
    // Prévia x última mensagem (mock): "UI/UX + Télcio" mostra "Nova conversa" mas tem mensagens
    const previa = await item(p, "UI/UX").innerText();
    await openChat(p, "UI/UX");
    r.previaXUltima = { previa: previa.replace(/\s+/g, " "), ultimaMensagem: (await msgs(p).last().innerText()).replace(/\s+/g, " ").slice(0, 80) };
    // Selecionada: aria-current, e não lida some ao abrir
    r.itemSelecionado = { ariaCurrent: await item(p, "UI/UX").getAttribute("aria-current") };
    const emblemaAntes = await p.getByText("3", { exact: true }).count();
    await openChat(p, "Grupo Voalle");
    r.naoLidasAoAbrir = { emblemaAntes, emblemaDepois: await p.getByText("3", { exact: true }).count() };
    // Selo de não lidas no trilho de apps
    r.seloNoTrilho = await p.evaluate(() => Array.from(document.querySelectorAll("button")).filter((b) => /^(eChat|Elleven|Explorar)$/.test(b.getAttribute("aria-label") || "")).map((b) => ({ app: b.getAttribute("aria-label"), selo: (b.querySelector("[class*=Badge]") || b.parentElement.querySelector("[class*=Badge]"))?.textContent || null })));
    await p.close();
    return r;
  });

  // ============ 2) SEM CONVERSA SELECIONADA + 3) CONVERSA DIRETA ============
  await step("estadoVazioSemSelecao", async () => {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p);
    const r = { texto: (await p.getByText("Nenhuma conversa aberta").locator("..").innerText()).replace(/\s+/g, " "), botaoNovaConversa: (await p.getByRole("button", { name: "Nova conversa" }).count()) > 0 };
    await shot(p, "02-sem-selecao.png");
    await p.close();
    return r;
  });

  await step("conversaDireta", async () => {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p);
    await openChat(p, "Fernando");
    const r = {};
    await shot(p, "03-conversa-direta.png");
    r.alvosPequenos = await pequenos(p);
    r.fontes = await fontesPequenas(p);
    // Horário por mensagem e separador de data: só conta o que não é texto de mensagem.
    r.estruturaDaThread = await p.evaluate(() => {
      let c = document.querySelector("[data-message-id]"); while (c && getComputedStyle(c).overflowY !== "auto") c = c.parentElement;
      const fora = Array.from(c.children).filter((x) => !x.hasAttribute("data-message-id") && !x.querySelector("[data-message-id]")).map((x) => x.innerText.trim()).filter(Boolean);
      const semTexto = c.cloneNode(true); semTexto.querySelectorAll("[data-message-id]").forEach((m) => m.querySelectorAll("div").forEach((d) => { if (!d.children.length) d.textContent = ""; }));
      return { elementosForaDasMensagens: fora, horarioVisivel: /\b\d{1,2}[h:]\d{2}\b/.test(semTexto.innerText), totalMensagens: c.querySelectorAll("[data-message-id]").length };
    });
    r.regiaoAoVivo = await p.evaluate(() => ({ log: document.querySelectorAll("[role=log]").length, live: document.querySelectorAll("[aria-live]").length }));
    r.contraste = {
      textoBolhaCinza: await contrast(p, { sel: "div", text: "Bom dia, Gabriel" }),
      textoBolhaAzul: await contrast(p, { sel: "div", text: "Bom dia! Consegui" }),
      placeholderCompositor: await contrast(p, { sel: "textarea", placeholder: true }),
      iconeCompositor: await contrast(p, { sel: "button[aria-label='Anexar arquivo']" }),
      iconeEnviarDesabilitado: await contrast(p, { sel: "button[aria-label='Enviar']" }),
      iconeBuscarNaConversa: await contrast(p, { sel: "button[aria-label='Buscar na conversa']" }),
    };
    // Barra de ações da mensagem: aparece no hover; cabe no topo da lista?
    const primeira = msgs(p).first();
    await primeira.hover(); await wait(p, 250);
    r.barraDeAcoes = await p.evaluate(() => {
      const bar = document.querySelector("[role=toolbar]"); if (!bar) return null;
      const r = bar.getBoundingClientRect();
      const sc = document.querySelector("[data-message-id]").parentElement.getBoundingClientRect();
      return { visivel: r.width > 0, topo: Math.round(r.top), topoDaLista: Math.round(sc.top), cortadaPeloTopo: r.top < sc.top, botoes: Array.from(bar.querySelectorAll("button")).map((x) => `${x.getAttribute("aria-label")} ${Math.round(x.getBoundingClientRect().width)}x${Math.round(x.getBoundingClientRect().height)}`) };
    });
    await shot(p, "04-acoes-da-mensagem.png");
    // Alcance por teclado: do item da lista até o campo de texto (mouse fora da conversa, senão a barra de ações fica aberta por hover)
    await p.mouse.move(5, 5); await wait(p, 200);
    await item(p, "Fernando").focus();
    const paradas = await tabStops(p, 120, "Digite uma mensagem…");
    r.teclado = { paradasAteOCampo: paradas.length, paradas, alcancouBarraDeAcoes: paradas.some((x) => /^(Responder|Responder em thread|Favoritar|Encaminhar|Fixar mensagem|Adicionar reação)$/.test(x)), alcancouBotaoDesafixar: paradas.some((x) => /Desafixar/.test(x)) };
    // Indicador de foco por teclado (MUI ButtonBase usa ripple; confere contorno, sombra e a classe focusVisible) em 3 controles
    r.focoVisivel = {};
    const focar = async (nome, loc) => { await loc.focus(); await p.keyboard.press("Shift+Tab"); await p.keyboard.press("Tab"); await wait(p, 300); return p.evaluate(() => { const a = document.activeElement; const s = getComputedStyle(a); return { classeFocusVisible: a.className.includes("focusVisible"), outline: s.outlineStyle + " " + s.outlineWidth, sombra: s.boxShadow !== "none", ripple: !!a.querySelector(".MuiTouchRipple-ripplePulsate,.MuiTouchRipple-rippleVisible") }; }); };
    r.focoVisivel.itemDaLista = await focar("lista", item(p, "Grupo Voalle"));
    await shot(p, "24-foco-item-lista.png");
    r.focoVisivel.filtro = await focar("filtro", p.getByRole("button", { name: "Não lidas" }));
    r.focoVisivel.buscarNaConversa = await focar("buscar", p.getByRole("button", { name: "Buscar na conversa" }));
    await shot(p, "25-foco-buscar-na-conversa.png");
    await p.close();
    return r;
  });

  // ============ 4) AÇÕES SEM EFEITO (reações, favoritar, encaminhar, ferramentas do compositor) ============
  await step("acoesSemEfeito", async () => {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p); await openChat(p, "Fernando");
    const r = { mensagem: {}, compositor: {} };
    // Depois das correções: controles sem função ficam desabilitados com dica "Em breve"; os demais precisam ter efeito visível.
    const estado = (loc) => loc.first().evaluate((e) => ({ desabilitado: !!e.disabled, dica: (e.parentElement.getAttribute("aria-label") || e.title || "").includes("Em breve") }));
    for (const nome of ["👍", "Adicionar reação", "Encaminhar", "Favoritar"]) {
      await msgs(p).nth(2).hover(); await wait(p, 200);
      const loc = p.getByRole("button", { name: nome });
      const e = (await loc.count()) ? await estado(loc) : { ausente: true };
      if (e.desabilitado || e.ausente) { r.mensagem[nome] = { ...e, semEfeito: null }; continue; }
      if (nome === "Favoritar") {
        // O efeito é o estado do botão (aria-pressed), que o instantâneo de texto não enxerga.
        const antes = await loc.first().getAttribute("aria-pressed"); await loc.first().click(); await wait(p, 300);
        const depois = await p.getByRole("button", { name: /Favoritar|Desfavoritar|Remover dos favoritos/ }).first().getAttribute("aria-pressed");
        r.mensagem[nome] = { ...e, semEfeito: antes === depois, ariaPressed: `${antes} → ${depois}` };
      } else r.mensagem[nome] = { ...e, semEfeito: await semEfeito(p, loc.first()) };
    }
    for (const nome of ["Anexar arquivo", "Formatação", "Emoji", "Ditar", "Gravar áudio"]) {
      const loc = p.getByRole("button", { name: nome, exact: true });
      const e = await estado(loc);
      if (e.desabilitado) { r.compositor[nome] = { ...e, semEfeito: null }; continue; }
      if (nome === "Anexar arquivo") {
        // O efeito é abrir o seletor de arquivos do sistema, que não aparece no HTML.
        const [fc] = await Promise.all([p.waitForEvent("filechooser", { timeout: 2500 }).catch(() => null), loc.click()]);
        r.compositor[nome] = { ...e, semEfeito: !fc, abreSeletorDeArquivos: !!fc };
      } else r.compositor[nome] = { ...e, semEfeito: await semEfeito(p, loc) };
    }
    await p.close();
    return r;
  });

  // ============ 5) ENVIO, ROLAGEM, PRÉVIA, RASCUNHO ============
  await step("envioERolagem", async () => {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p);
    const r = {};
    // Abre a conversa longa e vê se ela já abre no fim
    await openChat(p, "Website");
    r.abreNoFim = await rolagem(p);
    await shot(p, "05-grupo-website-abertura.png");
    // Envia e vê se a nova mensagem fica visível
    await textarea(p).click();
    await p.keyboard.type("Teste de envio 1"); await p.keyboard.press("Enter"); await wait(p, 500);
    r.depoisDeEnviar = await rolagem(p);
    await shot(p, "05b-grupo-website-apos-enviar.png");
    // Enter envia, Shift+Enter quebra linha
    await p.keyboard.type("linha 1"); await p.keyboard.press("Shift+Enter"); await p.keyboard.type("linha 2");
    r.shiftEnterQuebraLinha = (await textarea(p).inputValue()).includes("\n");
    await p.keyboard.press("Enter"); await wait(p, 300);
    // Prévia e horário da lista depois de enviar
    r.listaDepoisDeEnviar = { previa: (await item(p, "Website").innerText()).replace(/\s+/g, " "), ordem: await p.evaluate(() => Array.from(document.querySelectorAll("button")).filter((x) => /\d{2}h\d{2}/.test(x.innerText)).map((x) => x.innerText.split("\n")[1]?.slice(0, 18))) };
    // Rascunho: some ao trocar de conversa?
    await openChat(p, "Fernando");
    await textarea(p).click(); await p.keyboard.type("rascunho importante");
    await openChat(p, "Grupo Voalle");
    await openChat(p, "Fernando");
    r.rascunhoApósTrocar = await textarea(p).inputValue();
    await textarea(p).fill("");
    // Muitas mensagens seguidas: a conversa acompanha a última?
    for (let i = 1; i <= 12; i++) { await textarea(p).click(); await p.keyboard.type("Mensagem de carga " + i); await p.keyboard.press("Enter"); await wait(p, 80); }
    await wait(p, 400);
    r.depoisDe12Envios = await rolagem(p);
    await shot(p, "05c-conversa-apos-12-envios.png");
    // Resposta citando: autor mostrado em grupo
    await openChat(p, "Grupo Voalle");
    await msgs(p).first().hover(); await wait(p, 200);
    await p.getByRole("button", { name: "Responder", exact: true }).first().click(); await wait(p, 250);
    r.respostaEmGrupo = { citaAutor: (await p.getByText(/Respondendo a/).first().innerText()).replace(/\s+/g, " "), autorDaMensagem: "Liana" };
    await shot(p, "06-resposta-em-grupo.png");
    await p.keyboard.press("Escape"); await wait(p, 200);
    r.escCancelaResposta = (await p.getByText(/Respondendo a/).count()) === 0;
    await p.close();
    return r;
  });

  // ============ 6) MENÇÃO @ E PROTOCOLO # ============
  await step("mencaoEProtocolo", async () => {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p); await openChat(p, "Grupo Voalle");
    const r = {};
    await textarea(p).click(); await p.keyboard.type("@"); await wait(p, 300);
    const lista = p.getByRole("listbox");
    r.arroba = { abre: (await lista.count()) > 0, itens: await lista.getByRole("option").count(), primeiros: (await lista.getByRole("option").allInnerTexts()).slice(0, 4) };
    await shot(p, "07-mencao.png");
    await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter"); await wait(p, 200);
    r.arroba.textoDepoisDeEscolher = await textarea(p).inputValue();
    await textarea(p).fill(""); await p.keyboard.type("#"); await wait(p, 300);
    r.hashtag = { abre: (await p.getByRole("listbox").count()) > 0, itens: await p.getByRole("listbox").getByRole("option").count(), primeiros: (await p.getByRole("listbox").getByRole("option").allInnerTexts()).slice(0, 4) };
    await p.keyboard.press("Escape");
    r.escFechaLista = (await p.getByRole("listbox").count()) === 0;
    await textarea(p).fill("");
    await p.close();
    return r;
  });

  // ============ 7) PAINÉIS LATERAIS ============
  await step("paineis", async () => {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    p.setDefaultTimeout(6000);
    await openEchat(p); await openChat(p, "Fernando");
    const r = {};
    const sub = async (nome, fn) => { try { r[nome] = await fn(); } catch (e) { r[nome] = { erro: String(e.message).split("\n")[0] }; } };
    const painel = (pp) => pp.locator("aside").first();
    const medirPainel = async () => {
      await wait(p, 450);
      const info = await p.evaluate(() => {
        const aside = document.querySelector("aside"); if (!aside) return { aberto: false };
        const ta = document.querySelector("textarea"); const a = document.activeElement;
        return { aberto: true, titulo: aside.querySelector("p")?.innerText, larguraPainel: Math.round(aside.getBoundingClientRect().width), larguraDoCampoDaConversa: ta ? Math.round(ta.getBoundingClientRect().width) : null, foco: (a.getAttribute("aria-label") || a.getAttribute("placeholder") || a.tagName).slice(0, 30), campos: Array.from(aside.querySelectorAll("input")).map((i) => i.placeholder) };
      });
      info.alvosPequenos = await pequenos(p, "aside");
      return info;
    };
    const abrir = async (rotulo) => { await p.getByRole("button", { name: "Mais opções" }).nth(1).click(); await wait(p, 250); await p.getByRole("menuitem", { name: rotulo }).click(); };
    const trocar = async (rotulo) => { await p.getByRole("button", { name: "Alterar painel lateral" }).click(); await wait(p, 250); await p.getByRole("menuitem", { name: rotulo }).click(); };

    await sub("menuDaConversa", async () => { await p.getByRole("button", { name: "Mais opções" }).nth(1).click(); await wait(p, 250); const itens = await p.getByRole("menuitem").allInnerTexts(); await shot(p, "08a-menu-da-conversa.png"); await p.keyboard.press("Escape"); await wait(p, 250); return itens; });
    // O perfil (Dados do usuário) não é <aside>: acha o painel pelo título.
    await sub("perfil", async () => {
      await abrir("Dados do usuário"); await wait(p, 450);
      // Depois das correções o perfil é <aside aria-label="Informações do perfil"> com <h2>.
      const caixa = p.locator("aside").first();
      const x = await p.evaluate(() => { const pn = document.querySelector("aside"); const a = document.activeElement; return { larguraPainel: Math.round(pn.getBoundingClientRect().width), larguraDoCampoDaConversa: Math.round(document.querySelector("textarea").getBoundingClientRect().width), foco: (a.getAttribute("aria-label") || a.tagName).slice(0, 30), asideSemantico: pn.tagName === "ASIDE" }; });
      x.texto = (await caixa.innerText()).replace(/\s+/g, " ").slice(0, 260);
      await shot(p, "08-painel-perfil.png");
      await p.getByRole("button", { name: "Fechar" }).first().click(); await wait(p, 300);
      return x;
    });
    await sub("topicos", async () => { await abrir("Tópicos"); const x = await medirPainel(); x.texto = (await painel(p).innerText()).replace(/\s+/g, " ").slice(0, 240); await shot(p, "09-painel-topicos.png"); return x; });
    await sub("escFechaPainel", async () => { await p.locator("aside input").first().focus(); await p.keyboard.press("Escape"); await wait(p, 350); const fechou = (await p.locator("aside").count()) === 0; if (!fechou) { /* mantém aberto para o próximo passo */ } return fechou; });
    if ((await p.locator("aside").count()) === 0) { await abrir("Tópicos"); await wait(p, 300); }
    await sub("trocaDePainel", async () => { await p.getByRole("button", { name: "Alterar painel lateral" }).click(); await wait(p, 250); const itens = await p.getByRole("menuitem").allInnerTexts(); await p.getByRole("menuitem", { name: "Arquivos" }).click(); await wait(p, 350); return { itensDoMenu: itens, tituloDepois: await p.locator("aside p").first().innerText() }; });
    await sub("arquivos", async () => { const x = await medirPainel(); x.texto = (await painel(p).innerText()).replace(/\s+/g, " ").slice(0, 240); x.botoes = (await painel(p).getByRole("button").allInnerTexts()).map((t) => t.trim()).filter(Boolean); await shot(p, "10-painel-arquivos.png"); return x; });
    await sub("fixadas", async () => { await trocar("Mensagens fixadas"); const x = await medirPainel(); x.texto = (await painel(p).innerText()).replace(/\s+/g, " ").slice(0, 240); await shot(p, "11-painel-fixadas.png"); return x; });
    await sub("fixadasClique", async () => { const alvo = painel(p).getByText(/Está\.|Show!|Combinado/).first(); await alvo.click(); await wait(p, 700); return { destacouMensagem: await p.evaluate(() => Array.from(document.querySelectorAll("[data-message-id] > div")).some((d) => getComputedStyle(d).boxShadow.includes("0, 148, 238"))) }; });
    await sub("fecharPainel", async () => { await painel(p).getByRole("button", { name: "Fechar" }).click(); await wait(p, 300); return { fechou: (await p.locator("aside").count()) === 0, foco: await p.evaluate(() => document.activeElement.getAttribute("aria-label") || document.activeElement.tagName) }; });
    await sub("pesquisa", async () => {
      await p.getByRole("button", { name: "Buscar na conversa" }).click(); await wait(p, 400);
      const x = await medirPainel();
      await p.keyboard.type("layout"); await wait(p, 350);
      x.resultadoParaLayout = (await painel(p).innerText()).replace(/\s+/g, " ").replace("Pesquisar mensagens", "").trim().slice(0, 200);
      x.mostraAutorOuHorario = /Gabriel|Fernando|\d{1,2}[h:]\d{2}/.test(x.resultadoParaLayout.replace(/Gabriel, Conseguiu|Gabriel! Conseguiu/g, ""));
      x.destacaOTermo = await p.locator("aside mark, aside strong, aside b, aside [class*=highlight]").count();
      await shot(p, "12-painel-pesquisa.png");
      // clicar no resultado leva à mensagem?
      const antes = await p.evaluate(() => Array.from(document.querySelectorAll("[data-message-id] > div")).filter((d) => getComputedStyle(d).boxShadow.includes("0, 148, 238")).length);
      await painel(p).getByText(/layout da listagem/).first().click(); await wait(p, 600);
      x.cliqueNoResultadoLevaAMensagem = (await p.evaluate(() => Array.from(document.querySelectorAll("[data-message-id] > div")).filter((d) => getComputedStyle(d).boxShadow.includes("0, 148, 238")).length)) > antes;
      await p.keyboard.press("Control+a"); await p.locator("aside input").first().fill("zzz"); await wait(p, 300);
      x.semResultado = (await painel(p).innerText()).replace(/\s+/g, " ").slice(-50);
      return x;
    });
    await p.close();
    return r;
  });

  await step("thread", async () => {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p); await openChat(p, "Grupo Voalle");
    const r = {};
    await msgs(p).nth(1).hover(); await wait(p, 200);
    await p.getByRole("button", { name: "Responder em thread" }).first().click(); await wait(p, 500);
    r.painel = { titulo: await p.locator("aside h2").first().innerText(), foco: await p.evaluate(() => document.activeElement.getAttribute("aria-label") || document.activeElement.tagName), temCheckbox: (await p.locator("aside").getByRole("checkbox").count()) > 0, textoDoCheckbox: (await p.locator("aside").innerText()).includes("Também enviar no canal") };
    const campo = p.locator("aside textarea, aside input[type=text]").first();
    await campo.click(); await p.keyboard.type("Resposta na thread"); await p.keyboard.press("Enter"); await wait(p, 400);
    r.depoisDeResponder = { respostasNoPainel: (await p.locator("aside").innerText()).includes("Resposta na thread"), contadorNaConversa: (await p.getByText(/1 resposta/).count()) > 0 };
    await shot(p, "13-thread.png");
    r.alvosPequenos = await pequenos(p, "aside");
    await p.close();
    return r;
  });

  await step("detalhesDoGrupo", async () => {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p);
    const r = { canais: {} };
    for (const nome of ["Grupo Voalle", "Dev - Jornada", "UI/UX", "Hackthon", "Website"]) {
      await openChat(p, nome);
      const cab = await p.getByText(/\d+ membros/).first().innerText();
      r.canais[nome] = { cabecalho: cab, avatarOnline: await p.evaluate(() => !!document.querySelector("[aria-label='Online'], [class*=online]")) };
    }
    await openChat(p, "Website");
    await p.getByRole("button", { name: /^Website Voalle$/ }).first().click(); await wait(p, 500);
    r.painel = (await p.locator("aside").innerText()).replace(/\s+/g, " ").slice(0, 320);
    r.mostraPessoasComPapel = /Dono/.test(r.painel);
    await shot(p, "14-detalhes-do-grupo.png");
    await p.close();
    return r;
  });

  await step("perfilDeContatoNovo", async () => {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p);
    await p.getByRole("button", { name: "Nova conversa" }).first().click(); await p.getByRole("dialog").waitFor(); await wait(p, 300);
    await p.getByRole("dialog").getByRole("button", { name: /^Selecionar Ana/ }).click();
    await p.getByRole("dialog").getByRole("button", { name: "Iniciar conversa" }).click(); await wait(p, 600);
    const r = {};
    r.estadoVazio = (await p.getByText("Sem mensagens ainda — diga olá!").count()) > 0;
    await shot(p, "15-conversa-nova-vazia.png");
    await p.getByRole("button", { name: "Ana Beatriz Lima", exact: true }).first().click({ timeout: 5000 }).catch(() => {}); await wait(p, 500);
    r.perfil = await p.evaluate(() => { const t = Array.from(document.querySelectorAll("p")).find((e) => e.textContent === "Informações do perfil"); return t ? t.parentElement.parentElement.innerText.replace(/\s+/g, " ").slice(0, 260) : ""; });
    r.camposComTraco = (r.perfil.match(/(^|\s)-(\s|$)/g) || []).length;
    await shot(p, "16-perfil-contato-novo.png");
    await p.close();
    return r;
  });

  // ============ 8) LARGURAS DA PÁGINA COM PAINEL LATERAL ============
  await step("larguraComPainel", async () => {
    const r = {};
    for (const [w, h] of [[1920, 1080], [1366, 768], [1280, 720], [1024, 768]]) {
      const p = await b.newPage({ viewport: { width: w, height: h } });
      await openEchat(p); await openChat(p, "Fernando");
      const semPainel = await p.evaluate(() => Math.round(document.querySelector("textarea").getBoundingClientRect().width));
      await p.getByRole("button", { name: "Mais opções" }).nth(1).click(); await wait(p, 250);
      await p.getByRole("menuitem", { name: "Dados do usuário" }).click(); await wait(p, 600);
      const medida = await p.evaluate(() => {
        const ta = document.querySelector("textarea");
        const a = document.querySelector("aside");
        const header = Array.from(document.querySelectorAll("button")).find((x) => x.getAttribute("aria-label") === "Buscar na conversa");
        // Coluna da conversa = primeiro ancestral do campo de texto que também contém a área de mensagens (role=log).
        let col = ta; while (col && !col.querySelector("[role=log]")) col = col.parentElement;
        const ar = a.getBoundingClientRect(), cr = col.getBoundingClientRect(), tr = ta.getBoundingClientRect();
        // Quando o painel abre sobre a conversa, só conta o trecho do campo e da coluna que não fica coberto por ele.
        const sobre = ar.left < cr.right - 1;
        const visivel = (r) => Math.max(0, Math.round((sobre ? Math.min(r.right, ar.left) : r.right) - r.left));
        return { campoVisivel: visivel(tr), colunaVisivel: visivel(cr), campo: Math.round(tr.width), painel: Math.round(ar.width), larguraDaColunaDaConversa: Math.round(cr.width), painelSobreAConversa: ar.left < cr.right - 1, rolagemHorizontalNaPagina: document.documentElement.scrollWidth > innerWidth, cabecalhoVisivel: header ? header.getBoundingClientRect().right <= innerWidth : null };
      });
      r[`${w}x${h}`] = { campoSemPainel: semPainel, ...medida };
      await shot(p, `17-painel-${w}x${h}.png`);
      await p.close();
    }
    return r;
  });

  // ============ 9) PAINEL FLUTUANTE ============
  await step("painelFlutuante", async () => {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await p.goto(BASE, { waitUntil: "networkidle" }); await wait(p, 400);
    const r = {};
    const abrir = p.getByRole("button", { name: "Abrir eChat" });
    const caixa = await abrir.boundingBox();
    r.botaoAbrir = { w: Math.round(caixa.width), h: Math.round(caixa.height) };
    await abrir.click(); await wait(p, 700);
    const dlg = p.getByRole("dialog", { name: "echat" });
    r.aberto = await dlg.count();
    const box = await dlg.boundingBox();
    r.painelPadrao = { w: Math.round(box.width), h: Math.round(box.height), foco: await p.evaluate(() => document.activeElement.getAttribute("aria-label") || document.activeElement.tagName), ariaModal: await dlg.getAttribute("aria-modal") };
    await shot(p, "18-flutuante-lista.png");
    r.fontes = await fontesPequenas(p, "[role=dialog][aria-label=echat]");
    // Conversa no modo estreito
    await dlg.getByRole("button", { name: /Fernando/ }).first().click(); await wait(p, 500);
    await shot(p, "19-flutuante-conversa-estreita.png");
    r.estreito = { controles: await dlg.evaluate((d) => Array.from(d.querySelectorAll("button,textarea,input")).filter((e) => e.getBoundingClientRect().width > 0).map((e) => (e.getAttribute("aria-label") || e.getAttribute("placeholder") || e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 24))) };
    r.estreito.temBuscaNaConversa = r.estreito.controles.includes("Buscar na conversa");
    r.estreito.temMenuDePaineis = r.estreito.controles.filter((c) => c === "Mais opções").length > 0;
    r.estreito.fixarMensagemPorHover = await (async () => { await msgs(p).nth(1).hover(); await wait(p, 200); return (await p.getByRole("button", { name: "Fixar mensagem" }).count()) > 0; })();
    r.estreito.voltarTamanho = await dlg.getByRole("button", { name: "Voltar" }).evaluate((e) => { const r = e.getBoundingClientRect(); return `${Math.round(r.width)}x${Math.round(r.height)} fonte ${getComputedStyle(e).fontSize}`; });
    r.estreito.alvosPequenos = await pequenos(p, "[role=dialog][aria-label=echat]");
    // "Responder em thread" no modo estreito: algo acontece?
    await msgs(p).nth(1).hover(); await wait(p, 200);
    r.estreito.threadSemEfeito = await semEfeito(p, p.getByRole("button", { name: "Responder em thread" }).first());
    // Escape fecha?
    await p.keyboard.press("Escape"); await wait(p, 300);
    r.escFecha = (await p.getByRole("dialog", { name: "echat" }).count()) === 0;
    if (!r.escFecha) {
      // Minimizar (clique no cabeçalho)
      await dlg.getByRole("button", { name: "Minimizar" }).click(); await wait(p, 500);
      const mb = await dlg.boundingBox();
      r.minimizado = { h: Math.round(mb.height), w: Math.round(mb.width), texto: (await dlg.innerText()).replace(/\s+/g, " ").slice(0, 60) };
      await shot(p, "20-flutuante-minimizado.png");
      await dlg.getByRole("button", { name: "Minimizar" }).click(); await wait(p, 500);
    }
    // Arrasta a borda para o modo largo
    const b1 = await dlg.boundingBox();
    await p.mouse.move(b1.x + 3, b1.y + 300); await p.mouse.down(); await p.mouse.move(b1.x - 420, b1.y + 300, { steps: 8 }); await p.mouse.up(); await wait(p, 500);
    const b2 = await dlg.boundingBox();
    r.largo = { w: Math.round(b2.width), listaMaisConversa: (await dlg.getByRole("button", { name: /Grupo Voalle/ }).count()) > 0 && (await dlg.locator("textarea").count()) > 0 };
    await shot(p, "21-flutuante-largo.png");
    // Painel lateral no modo largo
    await dlg.getByRole("button", { name: "Mais opções" }).last().click(); await wait(p, 250);
    await p.getByRole("menuitem", { name: "Dados do usuário" }).click(); await wait(p, 600);
    const b3 = await dlg.boundingBox();
    r.largoComPainel = { w: Math.round(b3.width), campo: await dlg.locator("textarea").first().evaluate((t) => Math.round(t.getBoundingClientRect().width)) };
    await shot(p, "22-flutuante-largo-painel.png");
    await p.close();
    // Mesmo gesto em 1024 px
    const q = await b.newPage({ viewport: { width: 1024, height: 768 } });
    await q.goto(BASE, { waitUntil: "networkidle" }); await q.getByRole("button", { name: "Abrir eChat" }).click(); await wait(q, 700);
    const d2 = q.getByRole("dialog", { name: "echat" });
    const c1 = await d2.boundingBox();
    await q.mouse.move(c1.x + 3, c1.y + 300); await q.mouse.down(); await q.mouse.move(c1.x - 420, c1.y + 300, { steps: 8 }); await q.mouse.up(); await wait(q, 500);
    await d2.getByRole("button", { name: /Fernando/ }).first().click(); await wait(q, 400);
    await d2.getByRole("button", { name: "Mais opções" }).last().click(); await wait(q, 250);
    await q.getByRole("menuitem", { name: "Dados do usuário" }).click(); await wait(q, 600);
    const c3 = await d2.boundingBox();
    r.largoComPainel1024 = { w: Math.round(c3.width), campo: await d2.locator("textarea").first().evaluate((t) => Math.round(t.getBoundingClientRect().width)) };
    await shot(q, "23-flutuante-1024-painel.png");
    await q.close();
    return r;
  });

  // Clique em "thread" no painel estreito não faz nada; ao alargar o painel, a coluna Thread aparece sozinha?
  await step("threadFantasmaNoPainelFlutuante", async () => {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await p.goto(BASE, { waitUntil: "networkidle" }); await p.getByRole("button", { name: "Abrir eChat" }).click(); await wait(p, 700);
    const dlg = p.getByRole("dialog", { name: "echat" });
    await dlg.getByRole("button", { name: /Fernando/ }).first().click(); await wait(p, 400);
    await msgs(p).nth(1).hover(); await wait(p, 200);
    await p.getByRole("button", { name: "Responder em thread" }).first().click(); await wait(p, 400);
    const r = { colunaAbertaNoEstreito: (await dlg.locator("aside").count()) > 0, larguraAntes: Math.round((await dlg.boundingBox()).width) };
    const b1 = await dlg.boundingBox();
    await p.mouse.move(b1.x + 3, b1.y + 300); await p.mouse.down(); await p.mouse.move(b1.x - 420, b1.y + 300, { steps: 8 }); await p.mouse.up(); await wait(p, 600);
    r.depoisDeAlargar = { colunaThread: (await dlg.locator("aside").count()) > 0, titulo: (await dlg.locator("aside p").first().innerText().catch(() => "")), largura: Math.round((await dlg.boundingBox()).width) };
    await shot(p, "26-thread-fantasma.png");
    await p.close();
    return r;
  });

  // ============ 10) HTML / IDIOMA / PONTOS DE REFERÊNCIA ============
  await step("estrutura", async () => {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p); await openChat(p, "Fernando");
    const r = await p.evaluate(() => ({
      lang: document.documentElement.lang,
      main: document.querySelectorAll("main").length,
      nav: document.querySelectorAll("nav").length,
      listaComRole: document.querySelectorAll("[role=list],[role=listbox],ul,ol").length,
      titulosH: document.querySelectorAll("h1,h2,h3").length,
      avatarComAlt: Array.from(document.querySelectorAll("[class*=Avatar]")).length,
    }));
    await p.close();
    return r;
  });

  fs.writeFileSync(path.join(OUT, "medidas.json"), JSON.stringify(med, null, 2));
  console.log("\nmedidas.json gravado");
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

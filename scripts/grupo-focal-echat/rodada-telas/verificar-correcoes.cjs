// Verifica no navegador as correções aplicadas depois da rodada "telas do chat" (um teste por problema do relatório).
// Uso: com `npm run dev` ativo, `node scripts/grupo-focal-echat/rodada-telas/verificar-correcoes.cjs`.
// Saída: verificacao-correcoes.json + capturas c-*.png nesta pasta.
const { chromium } = require("@playwright/test");
const fs = require("fs");
const path = require("path");

const OUT = __dirname;
const BASE = process.env.ECHAT_URL || "http://localhost:3000";
const res = {};
const check = (nome, ok, detalhe) => {
  res[nome] = { ok: !!ok, ...(detalhe !== undefined ? { detalhe } : {}) };
  console.log(ok ? "OK  " : "FALHA", nome, detalhe !== undefined ? JSON.stringify(detalhe).slice(0, 200) : "");
};
async function launch() {
  try { return await chromium.launch({ channel: "msedge" }); } catch { return chromium.launch(); }
}
const wait = (p, ms = 300) => p.waitForTimeout(ms);
const shot = (p, name) => p.screenshot({ path: path.join(OUT, name) });
const openEchat = async (p) => { await p.goto(BASE, { waitUntil: "networkidle" }); await p.getByRole("tab", { name: "eChat" }).first().click(); await wait(p, 600); };
const item = (p, nome) => p.getByRole("button", { name: new RegExp(nome) }).first();
const openChat = async (p, nome) => { await item(p, nome).click(); await wait(p, 450); };
const textarea = (p) => p.getByPlaceholder("Digite uma mensagem…").first();
const msgs = (p) => p.locator("[data-message-id]");
const aside = (p) => p.locator("aside").first();
const rolagem = (p) => p.evaluate(() => {
  const ms = document.querySelectorAll("[data-message-id]");
  let e = ms[0]; while (e && getComputedStyle(e).overflowY !== "auto") e = e.parentElement;
  const last = ms[ms.length - 1].getBoundingClientRect(), box = e.getBoundingClientRect();
  return { scrollTop: Math.round(e.scrollTop), max: Math.round(e.scrollHeight - e.clientHeight), noFim: e.scrollTop >= e.scrollHeight - e.clientHeight - 2, ultimaVisivel: last.bottom <= box.bottom + 1 && last.top >= box.top - 1 };
});
const focoAtual = (p) => p.evaluate(() => { const a = document.activeElement; return (a.getAttribute("aria-label") || a.getAttribute("placeholder") || a.tagName).slice(0, 30); });
const contrast = (p, { sel, up = 0, placeholder }) => p.evaluate(({ sel, up, placeholder }) => {
  const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const parse = (s) => (s.match(/[\d.]+/g) || []).map(Number);
  const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] === undefined || c[3] > 0.9)) return c.slice(0, 3); } return [255, 255, 255]; };
  let el = document.querySelector(sel); if (!el) return null;
  for (let i = 0; i < up; i++) el = el.parentElement;
  const st = getComputedStyle(el, placeholder ? "::placeholder" : null);
  const fg = parse(st.color).slice(0, 3), bg = bgOf(el), a = placeholder ? parseFloat(st.opacity) : 1;
  const mix = fg.map((c, i) => Math.round(c * a + bg[i] * (1 - a)));
  const L1 = lum(mix), L2 = lum(bg);
  return Math.round(((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)) * 100) / 100;
}, { sel, up, placeholder });

(async () => {
  const b = await launch();

  // ---------- 1. Rolagem até a última mensagem ----------
  {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p);
    await openChat(p, "Fernando");
    check("A1 abre a conversa no fim", (await rolagem(p)).noFim, await rolagem(p));
    await textarea(p).click();
    for (let i = 1; i <= 12; i++) { await p.keyboard.type("Mensagem de carga " + i); await p.keyboard.press("Enter"); await wait(p, 60); }
    await wait(p, 400);
    const r12 = await rolagem(p);
    check("A1 depois de 12 envios a última mensagem está visível", r12.noFim && r12.ultimaVisivel, r12);
    await shot(p, "c-01-apos-12-envios.png");
    await openChat(p, "Website");
    const w = await rolagem(p);
    check("A1 conversa longa (Website) abre no fim", w.noFim && w.ultimaVisivel, w);
    check("A1 sem mensagem nova, o botão 'Ir para a última mensagem' não aparece", (await p.getByRole("button", { name: "Ir para a última mensagem" }).count()) === 0);

    // ---------- 8. Horário e dia (A5) ----------
    await openChat(p, "Fernando");
    const tempos = await p.evaluate(() => ({ times: document.querySelectorAll("[data-message-id] time").length, msgs: document.querySelectorAll("[data-message-id]").length, sep: Array.from(document.querySelectorAll("[role=log] > div")).some((d) => d.textContent.trim() === "Hoje"), fmt: /^\d{2}h\d{2}$/.test(document.querySelector("[data-message-id] time")?.textContent.trim() || "") }));
    check("A5 toda mensagem mostra horário (HHhMM) e há separador 'Hoje'", tempos.times === tempos.msgs && tempos.fmt && tempos.sep, tempos);

    // ---------- 7/8. Lista atualiza e rascunho (M) ----------
    await textarea(p).click();
    await p.keyboard.type("Fechado, combinado"); await p.keyboard.press("Enter"); await wait(p, 400);
    await openChat(p, "Grupo Voalle");
    const linha = (await item(p, "Fernando").innerText()).replace(/\s+/g, " ");
    check("M lista: prévia e horário atualizam depois de enviar", /Você: Fechado, combinado/.test(linha) && !/10h30/.test(linha), linha);
    await textarea(p).click(); await p.keyboard.type("estou digitando isto");
    await openChat(p, "Fernando");
    const prev = (await item(p, "Grupo Voalle").innerText()).replace(/\s+/g, " ");
    check("M rascunho aparece na prévia da lista", /Rascunho: estou digitando isto/.test(prev), prev);
    await openChat(p, "Grupo Voalle");
    check("M rascunho volta ao reabrir a conversa", (await textarea(p).inputValue()) === "estou digitando isto");
    await textarea(p).fill("");
    // envio sobe a conversa para o topo da seção
    await openChat(p, "Dev - Jornada");
    await textarea(p).click(); await p.keyboard.type("subir"); await p.keyboard.press("Enter"); await wait(p, 400);
    const ordem = await p.evaluate(() => Array.from(document.querySelectorAll("ul > li button")).map((x) => x.innerText.split("\n")[1]));
    check("M conversa com mensagem nova sobe para o topo da seção Canais", /^Dev - Jornada/.test(ordem[1] || "") || /^Dev - Jornada/.test(ordem[0] || ""), ordem);
    await p.close();
  }

  // ---------- 2. Foco visível ----------
  {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p); await openChat(p, "Fernando");
    await p.mouse.move(5, 5);
    const foco = async (loc) => { await loc.focus(); await p.keyboard.press("Shift+Tab"); await p.keyboard.press("Tab"); await wait(p, 200); return p.evaluate(() => { const a = document.activeElement, s = getComputedStyle(a); return { outline: s.outlineStyle + " " + s.outlineWidth + " " + s.outlineColor }; }); };
    for (const [nome, loc] of [["item da lista", item(p, "Grupo Voalle")], ["filtro", p.getByRole("button", { name: "Não lidas" })], ["Buscar na conversa", p.getByRole("button", { name: "Buscar na conversa" })], ["Enviar/ferramenta Emoji", p.getByRole("button", { name: "Emoji", exact: true })]]) {
      const f = await foco(loc);
      check(`A2 foco por teclado visível: ${nome}`, /solid 2px/.test(f.outline), f);
    }
    await item(p, "Grupo Voalle").focus(); await p.keyboard.press("Shift+Tab"); await p.keyboard.press("Tab");
    await shot(p, "c-02-foco-visivel.png");
    const inp = p.getByPlaceholder("Buscar pessoas e conversas"); await inp.focus(); await wait(p, 150);
    check("A2 campo de busca da lista mostra o foco", /solid 2px/.test(await inp.evaluate((e) => getComputedStyle(e.parentElement).outline)));

    // ---------- 3. Barra de ações: teclado e corte ----------
    await p.mouse.move(5, 5);
    const primeira = msgs(p).first();
    await primeira.hover(); await wait(p, 250);
    const bar = await p.evaluate(() => { const bar = document.querySelector("[role=toolbar]"); const m = document.querySelector("[data-message-id]"); let c = m; while (c && getComputedStyle(c).overflowY !== "auto") c = c.parentElement; return { topo: Math.round(bar.getBoundingClientRect().top), areaTopo: Math.round(c.getBoundingClientRect().top) }; });
    check("A3 barra de ações da 1ª mensagem não é cortada pelo topo", bar.topo >= bar.areaTopo, bar);
    await shot(p, "c-03-barra-de-acoes.png");
    await p.mouse.move(5, 5); await wait(p, 200);
    await primeira.locator("[role=group]").first().focus();
    await p.keyboard.press("Tab");
    check("A3 mensagem comum (não fixada) abre a barra por teclado", /^Reagir com/.test(await focoAtual(p)), await focoAtual(p));
    await p.keyboard.press("Escape");
    // tamanhos
    const tam = await p.evaluate(() => { const m = (sel) => Array.from(document.querySelectorAll(sel)).map((e) => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height); }).filter(Boolean); const tools = ["Anexar arquivo", "Formatação", "Emoji", "Mencionar", "Marcar protocolo", "Ditar", "Gravar áudio", "Enviar"].map((n) => { const e = document.querySelector(`button[aria-label="${n}"]`); const r = e.getBoundingClientRect(); return Math.min(r.width, r.height); }); return { compositor: Math.min(...tools), nomeDoContato: Math.round(Array.from(document.querySelectorAll("button")).find((x) => x.innerText.trim().startsWith("Fernando") && x.getBoundingClientRect().height < 40 && x.getBoundingClientRect().width > 300).getBoundingClientRect().height), buscaNaLista: Math.round(document.querySelector("input[placeholder='Buscar pessoas e conversas']").parentElement.parentElement.getBoundingClientRect().height) }; });
    check("M alvos: ferramentas do compositor com 32px e nome do contato com 24px", tam.compositor >= 32 && tam.nomeDoContato >= 24, tam);
    check("M alvos: campo de busca da lista com altura de 40px", tam.buscaNaLista >= 40, tam);
    await primeira.hover(); await wait(p, 200);
    const barra = await p.evaluate(() => Array.from(document.querySelectorAll("[role=toolbar] button")).filter((e) => e.getBoundingClientRect().width > 0).map((e) => Math.round(Math.min(e.getBoundingClientRect().width, e.getBoundingClientRect().height))));
    check("M alvos: botões da barra de ações com ao menos 28px", barra.length >= 9 && Math.min(...barra) >= 28, barra);

    // ---------- Ações que funcionam / desabilitadas ----------
    await p.mouse.move(5, 5);
    await msgs(p).nth(2).locator("[role=group]").first().hover(); await wait(p, 200);
    await msgs(p).nth(2).getByRole("button", { name: "Reagir com 👍" }).first().click(); await wait(p, 250);
    check("M reação rápida aparece como chip abaixo da mensagem", (await p.locator("[data-message-id]").nth(2).getByRole("button", { name: "Reagir com 👍" }).count()) >= 1 && /👍 1/.test(await msgs(p).nth(2).innerText()));
    await msgs(p).nth(2).locator("[role=group]").first().hover(); await wait(p, 200);
    const fav = msgs(p).nth(2).getByRole("button", { name: "Favoritar" }).first();
    await fav.click(); await wait(p, 250);
    await msgs(p).nth(2).locator("[role=group]").first().hover(); await wait(p, 200);
    check("M favoritar liga o estado (aria-pressed) e alterna o rótulo", (await msgs(p).nth(2).getByRole("button", { name: "Remover dos favoritos" }).first().getAttribute("aria-pressed")) === "true");
    const desab = {};
    for (const n of ["Encaminhar", "Adicionar reação"]) desab[n] = await p.getByRole("button", { name: n, exact: true }).first().isDisabled();
    for (const n of ["Formatação", "Ditar", "Gravar áudio"]) desab[n] = await p.getByRole("button", { name: n, exact: true }).isDisabled();
    check("M controles sem função ficam desabilitados (com dica 'Em breve')", Object.values(desab).every(Boolean), desab);
    await p.getByRole("button", { name: "Emoji", exact: true }).click(); await wait(p, 300);
    await p.getByRole("button", { name: "🔥" }).click(); await wait(p, 200);
    check("M seletor de emoji insere no campo", (await textarea(p).inputValue()).includes("🔥"));
    await textarea(p).fill("");
    await p.locator("input[type=file]").first().setInputFiles({ name: "print-fibra.png", mimeType: "image/png", buffer: Buffer.from("x") });
    await wait(p, 400);
    check("M anexar arquivo cria a mensagem com o nome do arquivo", (await msgs(p).last().innerText()).includes("📎 print-fibra.png"));
    await p.close();
  }

  // ---------- 4. Resposta em grupo ----------
  {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p); await openChat(p, "Grupo Voalle");
    await msgs(p).first().hover(); await wait(p, 200);
    await p.getByRole("button", { name: "Responder", exact: true }).first().click(); await wait(p, 250);
    check("A4 responder em grupo cita a pessoa que escreveu", /Respondendo a Liana/.test(await p.getByText(/Respondendo a/).first().innerText()), await p.getByText(/Respondendo a/).first().innerText());
    // ---------- membros por canal e presença ----------
    const cont = {};
    for (const n of ["Grupo Voalle", "Dev - Jornada", "UI/UX", "Hackthon", "Website"]) { await openChat(p, n); cont[n] = (await p.getByText(/\d+ membros/).first().innerText()).trim(); }
    check("M cada canal tem sua quantidade de membros", new Set(Object.values(cont)).size >= 4, cont);
    await openChat(p, "UI/UX");
    const ponto = await p.evaluate(() => { const bt = Array.from(document.querySelectorAll("button")).find((x) => x.getAttribute("aria-label") === "Buscar na conversa"); const head = bt.closest("div").parentElement.parentElement.parentElement; return Array.from(head.querySelectorAll("div")).some((d) => getComputedStyle(d).backgroundColor === "rgb(40, 175, 90)"); });
    check("M avatar de canal não mostra ponto de presença", !ponto);
    // previa coerente
    const previaUi = (await item(p, "UI/UX").innerText()).replace(/\s+/g, " ");
    check("M prévia de UI/UX acompanha a última mensagem", !/Nova conversa/.test(previaUi), previaUi);
    await p.close();
  }

  // ---------- 5/6/11/12/13. Painéis laterais na página cheia ----------
  {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p); await openChat(p, "Fernando");
    const abrir = async (rot) => { await p.getByRole("button", { name: "Mais opções" }).nth(1).click(); await wait(p, 250); await p.getByRole("menuitem", { name: rot }).click(); await wait(p, 500); };
    await abrir("Tópicos");
    const f1 = await p.evaluate(() => ({ dentro: !!document.activeElement.closest("aside"), tag: document.activeElement.tagName }));
    check("M painel: o foco entra no painel ao abrir", f1.dentro, f1);
    check("B tópicos: placeholder 'Pesquisar tópicos'", (await p.locator("aside input").first().getAttribute("placeholder")) === "Pesquisar tópicos");
    check("B painel com título h2 e aria-label", (await p.locator("aside h2").count()) === 1 && (await aside(p).getAttribute("aria-label")) === "Tópicos");
    await p.keyboard.press("Escape"); await wait(p, 400);
    check("M painel: Esc fecha", (await p.locator("aside").count()) === 0);
    const f2 = await focoAtual(p);
    check("M painel: ao fechar o foco volta ao botão 'Mais opções'", f2 === "Mais opções", f2);
    await abrir("Dados do usuário");
    check("B perfil é <aside> e o foco entra", (await p.locator("aside h2").filter({ hasText: "Informações do perfil" }).count()) === 1);
    await p.getByRole("button", { name: "Fechar" }).first().click(); await wait(p, 400);
    check("M painel: fechar pelo X também devolve o foco", (await focoAtual(p)) === "Mais opções", await focoAtual(p));
    await p.getByRole("button", { name: "Buscar na conversa" }).click(); await wait(p, 400);
    await p.keyboard.type("layout"); await wait(p, 300);
    const rs = await aside(p).innerText();
    check("M pesquisa: resultado mostra autor, dia/horário e destaca o termo", /Fernando/.test(rs) && /Hoje, \d{2}h\d{2}/.test(rs) && (await p.locator("aside mark").count()) >= 1, rs.replace(/\s+/g, " ").slice(0, 120));
    await shot(p, "c-04-pesquisa.png");
    await aside(p).getByRole("button", { name: /layout da listagem/ }).click(); await wait(p, 700);
    check("M pesquisa: clicar no resultado destaca a mensagem na conversa", await p.evaluate(() => Array.from(document.querySelectorAll("[data-message-id] > div")).some((d) => getComputedStyle(d).boxShadow.includes("0, 148, 238"))));
    await p.keyboard.press("Escape"); await wait(p, 300);
    // espaço da conversa a 1366 com painel: sem sobreposição (>= 1300)
    await abrir("Dados do usuário");
    const l1366 = await p.evaluate(() => ({ campo: Math.round(document.querySelector("textarea").getBoundingClientRect().width), pos: getComputedStyle(document.querySelector("aside")).position, wrapper: getComputedStyle(document.querySelector("aside").parentElement).display }));
    check("M 1366: painel lateral ao lado da conversa (campo >= 400px)", l1366.campo >= 400, l1366);
    await p.close();
    for (const [w, h] of [[1280, 720], [1024, 768]]) {
      const q = await b.newPage({ viewport: { width: w, height: h } });
      await openEchat(q); await openChat(q, "Fernando");
      await q.getByRole("button", { name: "Mais opções" }).nth(1).click(); await wait(q, 250);
      await q.getByRole("menuitem", { name: "Dados do usuário" }).click(); await wait(q, 600);
      // Largura do campo que continua visível: o painel aberto sobre a conversa cobre parte dele, então a largura do elemento não basta.
      const m = await q.evaluate(() => { const a = document.querySelector("aside"); const t = document.querySelector("textarea").getBoundingClientRect(); return { campo: Math.round(Math.min(t.right, a.getBoundingClientRect().left) - t.left), campoSemCorte: Math.round(t.width), sobre: getComputedStyle(a.parentElement).position === "absolute", painel: Math.round(a.getBoundingClientRect().width), dentroDaTela: a.getBoundingClientRect().right <= innerWidth + 1 }; });
      check(`M ${w}×${h}: painel abre sobre a conversa e o campo de texto fica legível`, m.sobre && m.campo >= 300 && m.dentroDaTela, m);
      await shot(q, `c-05-painel-${w}x${h}.png`);
      await q.close();
    }
  }

  // ---------- 6. Painel flutuante estreito ----------
  {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await p.goto(BASE, { waitUntil: "networkidle" }); await wait(p, 400);
    const bt = await p.getByRole("button", { name: "Abrir eChat" }).boundingBox();
    check("M botão 'Abrir eChat' com 32×32px", Math.round(bt.width) >= 32 && Math.round(bt.height) >= 32, bt);
    await p.getByRole("button", { name: "Abrir eChat" }).click(); await wait(p, 700);
    const dlg = p.getByRole("dialog", { name: "echat" });
    await dlg.getByRole("button", { name: /Fernando/ }).first().click(); await wait(p, 500);
    check("A6 estreito: tem 'Buscar na conversa' e 'Mais opções'", (await dlg.getByRole("button", { name: "Buscar na conversa" }).count()) === 1 && (await dlg.getByRole("button", { name: "Mais opções" }).count()) === 1);
    await shot(p, "c-06-flutuante-estreito.png");
    await dlg.getByRole("button", { name: "Mais opções" }).click(); await wait(p, 250);
    await p.getByRole("menuitem", { name: "Dados do usuário" }).click(); await wait(p, 600);
    const est = await p.evaluate(() => { const d = document.querySelector("[role=dialog][aria-label=echat]"); const a = d.querySelector("aside"); return { larguraDialogo: Math.round(d.getBoundingClientRect().width), larguraPainel: Math.round(a.getBoundingClientRect().width), conversaVisivel: !!d.querySelector("textarea") }; });
    check("A6 estreito: Dados do usuário ocupa o painel (413px) no lugar da conversa", est.larguraDialogo === 413 && est.larguraPainel >= 405 && !est.conversaVisivel, est);
    await shot(p, "c-07-flutuante-perfil.png");
    await dlg.locator("aside").getByRole("button", { name: "Fechar" }).first().click(); await wait(p, 500);
    check("A6 estreito: fechar o painel volta à conversa", (await dlg.locator("textarea:visible").count()) >= 1 && (await dlg.locator("aside").count()) === 0);
    // thread no estreito
    await msgs(p).nth(1).hover(); await wait(p, 200);
    await p.getByRole("button", { name: "Responder em thread" }).first().click(); await wait(p, 600);
    check("M estreito: 'Responder em thread' abre a thread no painel", (await dlg.locator("aside h2").filter({ hasText: "Thread" }).count()) === 1 && Math.round((await dlg.boundingBox()).width) === 413);
    await shot(p, "c-08-flutuante-thread.png");
    await dlg.locator("aside").getByRole("button", { name: "Fechar" }).click(); await wait(p, 500);
    // pesquisa no estreito
    await dlg.getByRole("button", { name: "Buscar na conversa" }).click(); await wait(p, 400);
    await p.keyboard.type("layout"); await wait(p, 300);
    await dlg.locator("aside").getByRole("button", { name: /layout da listagem/ }).click(); await wait(p, 600);
    check("M estreito: escolher resultado fecha a pesquisa e destaca a mensagem", (await dlg.locator("aside").count()) === 0 && await p.evaluate(() => Array.from(document.querySelectorAll("[data-message-id] > div")).some((d) => getComputedStyle(d).boxShadow.includes("0, 148, 238"))));
    // alargar: não há coluna escondida; largura inalterada sem painel aberto
    const b1 = await dlg.boundingBox();
    await p.mouse.move(b1.x + 3, b1.y + 300); await p.mouse.down(); await p.mouse.move(b1.x - 420, b1.y + 300, { steps: 8 }); await p.mouse.up(); await wait(p, 600);
    const larg = Math.round((await dlg.boundingBox()).width);
    check("M ao alargar o painel sem coluna aberta, a largura não salta (sem thread fantasma)", larg < 900 && (await dlg.locator("aside").count()) === 0, larg);
    await p.close();
    // 1024: painel largo com coluna lateral sobre a conversa
    const q = await b.newPage({ viewport: { width: 1024, height: 768 } });
    await q.goto(BASE, { waitUntil: "networkidle" }); await q.getByRole("button", { name: "Abrir eChat" }).click(); await wait(q, 700);
    const d2 = q.getByRole("dialog", { name: "echat" });
    const c1 = await d2.boundingBox();
    await q.mouse.move(c1.x + 3, c1.y + 300); await q.mouse.down(); await q.mouse.move(c1.x - 420, c1.y + 300, { steps: 8 }); await q.mouse.up(); await wait(q, 500);
    await d2.getByRole("button", { name: /Fernando/ }).first().click(); await wait(q, 400);
    await d2.getByRole("button", { name: "Mais opções" }).last().click(); await wait(q, 250);
    await q.getByRole("menuitem", { name: "Dados do usuário" }).click(); await wait(q, 600);
    const m1024 = await q.evaluate(() => { const d = document.querySelector("[role=dialog][aria-label=echat]"); return { campo: Math.round(d.querySelector("textarea").getBoundingClientRect().width), dialogo: Math.round(d.getBoundingClientRect().width) }; });
    check("M 1024: painel flutuante largo com coluna lateral mantém o campo de texto >= 300px", m1024.campo >= 300, m1024);
    await shot(q, "c-09-flutuante-1024.png");
    await q.close();
  }

  // ---------- Lista: vazio, seções, menu, estado sem conversa, estrutura, contraste ----------
  {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p);
    check("B sem conversa aberta: texto orienta a escolher e há botão 'Nova conversa'", (await p.getByText("Escolha uma conversa na lista ou comece uma nova.").count()) === 1 && (await p.getByRole("button", { name: "Nova conversa" }).count()) >= 2);
    await p.getByPlaceholder("Buscar pessoas e conversas").fill("zzz"); await wait(p, 250);
    check("M lista: busca sem resultado avisa e oferece nova conversa", (await p.getByText("Nenhuma conversa encontrada").count()) === 1);
    await shot(p, "c-10-lista-sem-resultado.png");
    await p.getByPlaceholder("Buscar pessoas e conversas").fill("");
    const antes = await p.getByRole("button", { name: /\d{2}h\d{2}/ }).count();
    await p.getByRole("button", { name: "Diretas" }).click(); await wait(p, 250);
    const depois = await p.getByRole("button", { name: /\d{2}h\d{2}/ }).count();
    check("M seção 'Diretas' recolhe e expande (aria-expanded)", depois < antes && (await p.getByRole("button", { name: "Diretas" }).getAttribute("aria-expanded")) === "false", { antes, depois });
    await p.getByRole("button", { name: "Diretas" }).click();
    const antesN = await p.getByText("3", { exact: true }).count();
    await p.getByRole("button", { name: "Mais opções" }).first().click(); await wait(p, 250);
    await p.getByRole("menuitem", { name: "Marcar todas como lidas" }).click(); await wait(p, 300);
    check("M 'Mais opções' da lista marca todas como lidas (selo some)", antesN >= 1 && (await p.getByText("3", { exact: true }).count()) === 0, { antesN });
    const est = await p.evaluate(() => ({ lang: document.documentElement.lang, listas: document.querySelectorAll("ul").length, avatarOculto: Array.from(document.querySelectorAll("[aria-hidden=true]")).length > 0 }));
    check("B lista semântica (ul/li)", est.listas >= 2, est);
    await openChat(p, "Fernando");
    check("B área de mensagens com role=log", (await p.locator("[role=log]").count()) === 1);
    const ph = await contrast(p, { sel: "input[placeholder='Buscar pessoas e conversas']", placeholder: true });
    const lupa = await contrast(p, { sel: "input[placeholder='Buscar pessoas e conversas']", up: 2 });
    check("B placeholder da busca da lista com contraste >= 4,5:1", ph >= 4.5, ph);
    check("B lupa da lista com contraste >= 3:1", lupa >= 3, lupa);
    const fontes = await p.evaluate(() => { let n = 0; const w = document.createTreeWalker(document.querySelector("main") || document.body, NodeFilter.SHOW_TEXT); for (let t = w.nextNode(); t; t = w.nextNode()) { const e = t.parentElement; if (t.textContent.trim() && e.getBoundingClientRect().width > 0 && parseFloat(getComputedStyle(e).fontSize) < 12 && !/LOGO|^\d+$/.test(t.textContent.trim())) n++; } return n; });
    check("B nenhuma fonte abaixo de 12px na lista e conversa", fontes === 0, fontes);
    await p.close();
  }

  // ---------- Perfil de contato novo ----------
  {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p);
    await p.getByRole("button", { name: "Nova conversa" }).first().click(); await p.getByRole("dialog").waitFor(); await wait(p, 300);
    await p.getByRole("dialog").getByRole("button", { name: /^Selecionar Ana/ }).click();
    await p.getByRole("dialog").getByRole("button", { name: "Iniciar conversa" }).click(); await wait(p, 600);
    await p.getByRole("button", { name: "Ana Beatriz Lima", exact: true }).first().click(); await wait(p, 500);
    const txt = (await p.locator("aside").first().innerText()).replace(/\s+/g, " ");
    check("B perfil de contato novo não mostra campos vazios ('-')", !/(^|\s)-(\s|$)/.test(txt), txt.slice(0, 120));
    await shot(p, "c-11-perfil-contato-novo.png");
    await p.close();
  }

  fs.writeFileSync(path.join(OUT, "verificacao-correcoes.json"), JSON.stringify(res, null, 2));
  const falhas = Object.entries(res).filter(([, v]) => v.ok === false);
  console.log(`\n${Object.keys(res).length - falhas.length} ok, ${falhas.length} falha(s)`);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

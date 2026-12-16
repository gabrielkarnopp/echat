// Coleta evidências reais (medidas + capturas) do eChat, com foco no fluxo "Nova conversa".
// Uso: com `npm run dev` ativo, `node scripts/grupo-focal-echat/coletar-evidencias.cjs`.
// Usa o Edge instalado (channel "msedge"); se não houver, cai no Chromium do Playwright.
const { chromium } = require("@playwright/test");
const fs = require("fs");
const path = require("path");

const OUT = __dirname;
const BASE = process.env.ECHAT_URL || "http://localhost:3000";
const med = {};

async function launch() {
  try {
    return await chromium.launch({ channel: "msedge" });
  } catch {
    return chromium.launch();
  }
}

const shot = (p, name) => p.screenshot({ path: path.join(OUT, name) });

async function openEchat(p) {
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.getByRole("tab", { name: "eChat" }).or(p.getByText("eChat", { exact: true }).first()).first().click();
  await p.waitForTimeout(500);
}

const addBtn = (p) => p.getByRole("button", { name: "Nova conversa" }).first();
const dialog = (p) => p.getByRole("dialog");

async function openModal(p) {
  await addBtn(p).click();
  await dialog(p).waitFor();
  await p.waitForTimeout(350);
}

// Geometria do modal e se o rodapé/paginação cabem na viewport sem rolar.
const geometry = (p) =>
  p.evaluate(() => {
    const d = document.querySelector('[role="dialog"]');
    const paper = d?.closest(".MuiDialog-paper") || d;
    const r = (el) => (el ? el.getBoundingClientRect() : null);
    const confirm = Array.from(d.querySelectorAll("button")).find((b) => b.textContent.trim() === "Selecionar");
    const pag = Array.from(d.querySelectorAll("*")).find((e) => e.children.length === 0 && /registros? selecionados?/.test(e.textContent));
    const scroller = Array.from(d.querySelectorAll("*")).find((e) => getComputedStyle(e).overflowY === "auto");
    const pr = r(paper);
    return {
      viewport: { w: innerWidth, h: innerHeight },
      modal: pr && { w: Math.round(pr.width), h: Math.round(pr.height) },
      confirmBottom: confirm ? Math.round(r(confirm).bottom) : null,
      confirmVisible: confirm ? r(confirm).bottom <= innerHeight : null,
      paginationVisible: pag ? r(pag).bottom <= (r(scroller)?.bottom ?? innerHeight) && r(pag).top >= (r(scroller)?.top ?? 0) : null,
      scrollRegion: scroller ? { clientH: scroller.clientHeight, scrollH: scroller.scrollHeight } : null,
    };
  });

// Contraste WCAG entre a cor do texto e o fundo opaco mais próximo.
const contrast = (p, selector, textMatch) =>
  p.evaluate(
    ([sel, match]) => {
      const lum = (c) => {
        const v = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
        return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
      };
      const parse = (s) => (s.match(/[\d.]+/g) || []).map(Number);
      const bgOf = (el) => {
        for (let e = el; e; e = e.parentElement) {
          const c = parse(getComputedStyle(e).backgroundColor);
          if (c.length >= 3 && (c[3] === undefined || c[3] > 0.9)) return c.slice(0, 3);
        }
        return [255, 255, 255];
      };
      const el = Array.from(document.querySelectorAll(sel)).find((e) => !match || e.textContent.trim().includes(match) || e.placeholder === match);
      if (!el) return null;
      const st = getComputedStyle(el, el.placeholder ? "::placeholder" : null);
      const fg = parse(st.color).slice(0, 3);
      const a = parse(st.color)[3];
      const bg = bgOf(el);
      const L1 = lum(fg), L2 = lum(bg);
      const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      return { ratio: Math.round(ratio * 100) / 100, fg: st.color, alpha: a ?? 1, bg: `rgb(${bg.join(",")})` };
    },
    [selector, textMatch],
  );

// Percorre a ordem de Tab dentro do modal até repetir um elemento.
async function tabOrder(p, max = 40) {
  const seen = [];
  for (let i = 0; i < max; i++) {
    await p.keyboard.press("Tab");
    const info = await p.evaluate(() => {
      const a = document.activeElement;
      const inside = !!a?.closest('[role="dialog"]');
      return { inside, label: a ? ((a.getAttribute("aria-label") || a.getAttribute("placeholder") || a.textContent || a.tagName).trim().slice(0, 34)) : "nenhum" };
    });
    if (seen.length && seen[0].label === info.label) break;
    seen.push(info);
  }
  return seen;
}

(async () => {
  const b = await launch();

  // ---------- 1) Ponto de entrada: botão e atalhos ----------
  {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await openEchat(p);
    const btn = addBtn(p);
    const box = await btn.boundingBox();
    med.entrada = {
      alvoPx: { w: Math.round(box.width), h: Math.round(box.height) },
      ariaLabel: await btn.getAttribute("aria-label"),
      title: await btn.getAttribute("title"),
      temTooltipVisivelAoFoco: false,
    };
    await btn.focus();
    await p.waitForTimeout(500);
    med.entrada.temTooltipVisivelAoFoco = (await p.getByRole("tooltip").count()) > 0;
    // Atalho global para abrir (Ctrl+Alt+N / Ctrl+K)?
    await p.keyboard.press("Control+k");
    await p.waitForTimeout(300);
    med.entrada.atalhoCtrlK = (await dialog(p).count()) > 0;
    await shot(p, "01-lista-botao.png");
    await p.close();
  }

  // ---------- 2) Conversa direta em 3 larguras ----------
  for (const [w, h] of [[1920, 1080], [1366, 768], [1024, 768]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await openEchat(p);
    await openModal(p);
    med[`direta-${w}x${h}`] = await geometry(p);
    await shot(p, `02-direta-${w}x${h}.png`);
    await p.close();
  }

  // ---------- 3) Fluxo da conversa direta ----------
  {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await openEchat(p);
    await openModal(p);
    const d = dialog(p);
    const foco = await p.evaluate(() => { const a = document.activeElement; return a ? (a.getAttribute("aria-label") || a.getAttribute("role") || a.tagName) : "nenhum"; });
    const confirm = d.getByRole("button", { name: "Selecionar", exact: true });
    const desabilitado = await confirm.isDisabled();
    const motivo = await confirm.evaluate((el) => ({
      title: el.getAttribute("title"),
      describedby: el.getAttribute("aria-describedby"),
      textoVizinho: (el.parentElement?.innerText || "").replace(/\s+/g, " ").trim(),
    }));
    med.direta = { focoAoAbrir: foco, confirmaDesabilitadoSemSelecao: desabilitado, motivoDoBloqueio: motivo };
    await shot(p, "06-desabilitado-sem-motivo.png");

    // contraste dos textos de apoio
    med.contraste = {
      placeholderBusca: await contrast(p, "input", "Buscar por usuários"),
      botaoDesabilitado: await contrast(p, "button", "Selecionar"),
      registrosPorPagina: await contrast(p, "div,span", "Registro(s) por página"),
    };

    // elementos que parecem interativos mas não são
    med.decorativos = await p.evaluate(() => {
      const dlg = document.querySelector('[role="dialog"]');
      const nodes = Array.from(dlg.querySelectorAll("*")).filter((e) => e.children.length > 0 || e.textContent);
      const find = (t) => nodes.find((e) => e.childElementCount <= 2 && e.textContent.trim() === t || (e.textContent.trim().startsWith(t) && e.childElementCount === 1));
      const info = (t) => {
        const e = find(t);
        if (!e) return null;
        return { tag: e.tagName.toLowerCase(), role: e.getAttribute("role"), cursor: getComputedStyle(e).cursor, tabindex: e.getAttribute("tabindex"), temSeta: !!e.querySelector("svg") };
      };
      return { colunaGerente: info("Gerente"), registrosPorPagina: info("Registro(s) por página: 8") };
    });

    // busca
    const search = d.getByPlaceholder("Buscar por usuários");
    await search.fill("zzz");
    await p.waitForTimeout(200);
    med.busca = { semResultado: (await d.getByText("Nenhum usuário encontrado").count()) > 0 };
    await shot(p, "07-vazio-busca.png");
    await search.fill("ana");
    await p.waitForTimeout(200);
    med.busca.linhasParaAna = await d.getByRole("button", { name: /^Selecionar / }).count();
    // Enter no campo de busca confirma algo?
    await search.press("Enter");
    await p.waitForTimeout(200);
    med.busca.enterNaBuscaFechaModal = (await dialog(p).count()) === 0;

    // duplo clique na linha confirma?
    if (await dialog(p).count() === 0) await openModal(p);
    await d.getByRole("button", { name: /^Selecionar Ana/ }).dblclick();
    await p.waitForTimeout(300);
    med.direta.duploCliqueConfirma = (await dialog(p).count()) === 0;

    // Enter com pessoa selecionada confirma?
    if (await dialog(p).count() === 0) await openModal(p);
    await d.getByPlaceholder("Buscar por usuários").fill("");
    await d.getByRole("button", { name: /^Selecionar Bruno/ }).click();
    await d.getByRole("button", { name: /^Selecionar Bruno/ }).press("Enter");
    await p.waitForTimeout(300);
    med.direta.enterNaLinhaConfirma = (await dialog(p).count()) === 0;
    await p.close();
  }

  // ---------- 4) Ordem de Tab na conversa direta ----------
  {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await openEchat(p);
    await openModal(p);
    const ordem = await tabOrder(p, 40);
    med.teclado = { paradasDeTabNoModal: ordem.length, saiuDoModal: ordem.some((o) => !o.inside), primeiras: ordem.slice(0, 6).map((o) => o.label) };
    // setas nas abas
    await dialog(p).getByRole("tab", { name: "Conversa direta" }).focus();
    await p.keyboard.press("ArrowRight");
    med.teclado.setasTrocamAba = await dialog(p).getByRole("tab", { name: "Grupo" }).getAttribute("aria-selected");
    await p.close();
  }

  // ---------- 5) Grupo e canal ----------
  {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await openEchat(p);
    await openModal(p);
    const d = dialog(p);
    await d.getByRole("tab", { name: "Grupo" }).click();
    await p.waitForTimeout(300);
    med["grupo-1366x768"] = await geometry(p);
    await shot(p, "04-grupo-1366x768.png");

    await d.getByRole("tab", { name: "Canal" }).click();
    await p.waitForTimeout(300);
    med["canal-1366x768"] = await geometry(p);
    await shot(p, "05-canal-1366x768.png");

    // opções do "Onde"
    await d.getByRole("combobox").click();
    med.onde = { opcoes: await p.getByRole("option").count() };
    await p.keyboard.press("Escape");
    await p.waitForTimeout(250);

    // seleção múltipla: contador de selecionados no grupo/canal?
    await d.getByRole("tab", { name: "Grupo" }).click();
    await d.getByPlaceholder("Inserir nome").fill("Retenção Sul");
    await d.getByRole("button", { name: /^Selecionar Ana/ }).click();
    await d.getByRole("button", { name: /^Selecionar Bruno/ }).click();
    await d.getByRole("button", { name: /^Selecionar Camila/ }).click();
    med.grupo = {
      contadorDeSelecionados: (await d.getByText(/\d+ registros? selecionados?/).count()) > 0,
      chipsDosEscolhidos: (await d.locator("[class*=MuiChip]").count()) > 0,
    };
    await shot(p, "08-selecao-multipla.png");

    // troca de aba: o que se perde?
    await d.getByRole("tab", { name: "Canal" }).click();
    await d.getByRole("tab", { name: "Grupo" }).click();
    med.grupo.aposTrocarDeAba = {
      nomeMantido: (await d.getByPlaceholder("Inserir nome").inputValue()) === "Retenção Sul",
      selecionadosMantidos: await d.getByRole("button", { pressed: true }).count(),
    };

    // Esc com dados preenchidos: pede confirmação?
    await d.getByRole("tab", { name: "Grupo" }).click();
    await p.keyboard.press("Escape");
    await p.waitForTimeout(500);
    med.grupo.escComDadosPreenchidos = { fechouSemConfirmar: (await dialog(p).count()) === 0 };
    await openModal(p);
    await d.getByRole("tab", { name: "Grupo" }).click();
    med.grupo.dadosApósReabrir = (await d.getByPlaceholder("Inserir nome").inputValue()) || "(vazio)";
    await p.close();
  }

  // ---------- 6) Criar e voltar para a lista ----------
  {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await openEchat(p);
    await openModal(p);
    const d = dialog(p);
    await d.getByRole("tab", { name: "Canal" }).click();
    await d.getByPlaceholder("Inserir nome").fill("Queda de fibra - Zona Sul");
    await d.getByPlaceholder("Digite uma descrição...").fill("Acompanhamento do incidente de fibra");
    await d.getByRole("button", { name: /^Selecionar Ana/ }).click();
    await d.getByRole("button", { name: /^Selecionar Bruno/ }).click();
    await d.getByRole("button", { name: "Selecionar", exact: true }).click();
    await p.waitForTimeout(700);
    const nome = "Queda de fibra - Zona Sul";
    const item = p.getByText(nome).first();
    med.criacao = {
      apareceNaLista: (await p.getByText(nome).count()) > 0,
      textoDoItem: await item.evaluate((el) => (el.closest("li,button,[role=button],div[class*=MuiButtonBase]")?.innerText || el.parentElement?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 140)),
      feedbackDeSucesso: (await p.getByRole("status").count()) + (await p.getByRole("alert").count()) > 0,
    };
    await shot(p, "09-lista-apos-criar.png");
    // abrir detalhes do grupo para ver membros
    const info = p.getByRole("button", { name: /dados|detalhes|perfil|mais/i });
    med.criacao.botoesDeDetalhe = await info.count();
    await p.close();
  }

  // ---------- 7) Mesma ação no painel flutuante ----------
  {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await p.goto(BASE, { waitUntil: "networkidle" });
    const abrir = p.getByRole("button", { name: /eChat|chat/i }).first();
    med.painel = { botaoAbrirEncontrado: (await abrir.count()) > 0 };
    await p.close();
  }

  fs.writeFileSync(path.join(OUT, "medidas.json"), JSON.stringify(med, null, 2));
  console.log(JSON.stringify(med, null, 2));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

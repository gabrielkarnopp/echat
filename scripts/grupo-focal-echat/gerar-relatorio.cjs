// Gera feedback-grupo-focal-echat.html (autocontido, imagens em base64) a partir de personas.json, medidas.json e das capturas.
// Uso: node scripts/grupo-focal-echat/gerar-relatorio.cjs
const fs = require("fs");
const path = require("path");

const dir = __dirname;
const data = JSON.parse(fs.readFileSync(path.join(dir, "personas.json"), "utf8"));
const med = JSON.parse(fs.readFileSync(path.join(dir, "medidas.json"), "utf8"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const img = (file, alt) => `<img alt="${esc(alt)}" src="data:image/png;base64,${fs.readFileSync(path.join(dir, file)).toString("base64")}">`;
const fig = (file, cap) => `<figure>${img(file, cap)}<figcaption>${esc(cap)}</figcaption></figure>`;

const mean = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
const fmt = (n) => n.toFixed(1).replace(".", ",");
const cls = (n) => "s" + Math.round(n);
const SEV = { A: "Alta", M: "Média", B: "Baixa" };

const dimMeans = data.dims.map((d) => mean(data.personas.map((p) => p.notas[d.id])));
const overall = mean(dimMeans);
const best = dimMeans.indexOf(Math.max(...dimMeans));
const worst = dimMeans.indexOf(Math.min(...dimMeans));
const count = (s) => data.problemas.filter((p) => p.sev === s).length;

const notesTable = `<table><thead><tr><th>Dimensão</th>${data.personas.map((p) => `<th>${p.nome}</th>`).join("")}<th>Média</th></tr></thead><tbody>${data.dims
  .map((d, i) => `<tr><td>${d.nome}</td>${data.personas.map((p) => `<td><span class="s ${cls(p.notas[d.id])}">${p.notas[d.id]}</span></td>`).join("")}<td><span class="s ${cls(dimMeans[i])}">${fmt(dimMeans[i])}</span></td></tr>`)
  .join("")}</tbody></table>`;

const yes = (b) => (b === null || b === undefined ? "n/d" : b ? `<span class="ok">sim</span>` : `<span class="no">não</span>`);
const pct = (r) => (r ? Math.round((r.clientH / r.scrollH) * 100) + "%" : "n/d");
const rows = [
  ["Conversa direta", "direta-1920x1080", "1920×1080"],
  ["Conversa direta", "direta-1366x768", "1366×768"],
  ["Conversa direta", "direta-1024x768", "1024×768"],
  ["Grupo", "grupo-1366x768", "1366×768"],
  ["Canal", "canal-1366x768", "1366×768"],
];
const measureTable = `<table><thead><tr><th>Aba</th><th>Tela</th><th>Altura do modal</th><th>Parte do conteúdo visível sem rolar</th><th>"Selecionar" visível?</th><th>Paginação visível?</th></tr></thead><tbody>${rows
  .map(([aba, k, tela]) => {
    const m = med[k];
    return `<tr><td>${aba}</td><td>${tela}</td><td>${m.modal.h}px</td><td>${pct(m.scrollRegion)} (${m.scrollRegion.clientH} de ${m.scrollRegion.scrollH}px)</td><td>${yes(m.confirmVisible)}</td><td>${aba === "Conversa direta" ? yes(m.paginationVisible) : "n/a"}</td></tr>`;
  })
  .join("")}</tbody></table>
<p class="sub">Medido no navegador (Edge/Chromium) com o protótipo real em <code>localhost:3000</code>. Outras medidas: botão de nova conversa ${med.entrada.alvoPx.w}×${med.entrada.alvoPx.h}px; ${med.teclado.paradasDeTabNoModal} paradas de Tab no modal (saiu do modal: ${med.teclado.saiuDoModal ? "sim" : "não"}); contraste do placeholder ${String(med.contraste.placeholderBusca.ratio).replace(".", ",")}:1; seletor "Onde" com ${med.onde.opcoes} opção; Esc com dados preenchidos fecha sem confirmar: ${med.grupo.escComDadosPreenchidos.fechouSemConfirmar ? "sim" : "não"}; seleções mantidas ao trocar de aba: ${med.grupo.aposTrocarDeAba.selecionadosMantidos} de 3.</p>`;

const personaCard = (p) => `<div class="card persona" style="--c:${p.cor}">
  <div class="head"><div class="av">${p.avatar}</div><div><h3>${p.nome}</h3><div class="role">${p.papel}</div></div></div>
  <p class="ctx">${esc(p.contexto)}</p>
  <h4>O que funcionou</h4><ul>${p.gostou.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
  <h4>Problemas</h4><ul class="pl">${p.problemas.map((q) => `<li><span class="tag ${q.sev}">${SEV[q.sev]}</span>${esc(q.txt)}</li>`).join("")}</ul>
  <blockquote>“${esc(p.frase)}”</blockquote>
  <div class="mini">${data.dims.map((d) => `<span title="${d.nome}" class="s ${cls(p.notas[d.id])}">${p.notas[d.id]}</span>`).join("")}<small>média ${fmt(mean(Object.values(p.notas)))}</small></div>
</div>`;

const bySev = (s) => data.problemas.filter((p) => p.sev === s);
const problemCards = ["A", "M", "B"]
  .map((s) => `<h3 class="sevh"><span class="tag ${s}">${SEV[s]}</span> ${bySev(s).length} problema(s)</h3><div class="cons">${bySev(s)
    .map((p, i) => `<div class="card"><div class="n">${i + 1}</div><h4>${esc(p.titulo)}</h4><p><b>Quem apontou:</b> ${esc(p.quem)}</p><p><b>Evidência:</b> ${esc(p.evidencia)}</p><p class="sug"><b>Sugestão:</b> ${esc(p.sugestao)}</p></div>`)
    .join("")}</div>`)
  .join("");

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Grupo focal: nova conversa no eChat</title>
<style>
:root{--bg:#f5f7fa;--card:#fff;--ink:#1f2933;--mut:#5b6b7a;--line:#d9e1ea;--pri:#304A64;--ok:#139661;--warn:#C48A00;--bad:#C0392B}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 "Red Hat Display",system-ui,sans-serif}
main{max-width:1080px;margin:0 auto;padding:24px 16px 48px}
h1{font-size:26px;margin:0 0 4px}h2{font-size:19px;margin:36px 0 12px}h3{margin:0;font-size:16px}
.sub{color:var(--mut);margin:8px 0 16px;font-size:14px}
.verdict{background:var(--card);border:1px solid var(--line);border-left:4px solid var(--warn);border-radius:6px;padding:14px 16px;margin:16px 0}
.verdict b.big{font-size:22px;color:var(--warn)}
table{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line);border-radius:8px;overflow:hidden;font-size:14px}
th,td{padding:9px 12px;text-align:center;border-bottom:1px solid var(--line);vertical-align:top}
th:first-child,td:first-child{text-align:left}
thead th{background:var(--bg);color:var(--mut);font-weight:600}
.s{display:inline-block;min-width:26px;padding:1px 7px;border-radius:4px;font-weight:700;color:#fff;text-align:center}
.s5,.s4{background:var(--ok)}.s3{background:var(--warn)}.s2,.s1{background:var(--bad)}
.ok{color:var(--ok);font-weight:700}.no{color:var(--bad);font-weight:700}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:16px}
.card{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:16px}
.card h4{margin:12px 0 4px;font-size:12px;letter-spacing:.5px;text-transform:uppercase;color:var(--mut)}
.card ul{margin:0;padding-left:18px}.card li{margin:4px 0}
.card ul.pl{list-style:none;padding-left:0}
.persona{border-top:4px solid var(--c)}
.persona .head{display:flex;gap:12px;align-items:center}
.av{width:44px;height:44px;border-radius:50%;background:var(--c);color:#fff;display:grid;place-items:center;font-weight:700;font-size:20px;flex:none}
.role{color:var(--mut);font-size:13px}
.ctx{color:var(--mut);font-size:14px;margin:10px 0 0}
.mini{display:flex;gap:6px;align-items:center;margin-top:12px}.mini small{color:var(--mut);margin-left:6px}
blockquote{margin:12px 0 0;padding:8px 12px;border-left:3px solid var(--c,var(--pri));background:var(--bg);font-style:italic;border-radius:0 4px 4px 0}
.tag{display:inline-block;font-size:12px;font-weight:700;border-radius:4px;padding:0 6px;margin-right:6px;color:#fff;vertical-align:1px}
.A{background:var(--bad)}.M{background:var(--warn)}.B{background:var(--mut)}
.sevh{margin:22px 0 10px}
.cons{display:grid;gap:10px}
.cons .card{display:grid;grid-template-columns:auto 1fr;gap:4px 14px}
.cons .n{font-size:22px;font-weight:700;color:var(--pri);grid-row:span 4}
.cons h4{margin:0;font-size:15px;text-transform:none;letter-spacing:0;color:var(--ink)}
.cons p{margin:0;color:var(--mut);font-size:14px}.cons .sug{color:var(--ink)}
.ok-list{background:var(--card);border:1px solid var(--line);border-left:4px solid var(--ok);border-radius:6px;padding:10px 16px 10px 32px;margin:0}
.figs{display:grid;grid-template-columns:repeat(auto-fit,minmax(460px,1fr));gap:14px}
figure{margin:0;background:var(--card);border:1px solid var(--line);border-radius:8px;overflow:hidden}
figure img{display:block;width:100%;height:auto;background:#13283C}
figcaption{padding:8px 12px;font-size:13px;color:var(--mut)}
ol.next{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:12px 16px 12px 36px}
ol.next li{margin:6px 0}
code{background:var(--bg);padding:0 4px;border-radius:3px;font-size:13px}
@media (max-width:640px){th,td{padding:7px 6px;font-size:13px}.figs{grid-template-columns:1fr}}
</style>
</head>
<body>
<main>
<h1>Grupo focal sintético: nova conversa no eChat</h1>
<p class="sub">Experiência de criar uma conversa direta, um grupo ou um canal a partir do balão com "+" ao lado da busca. 4 personas sintéticas de atendentes de provedor (ISP) avaliaram o protótipo real, com medidas e capturas feitas no navegador. 08/12/2026.</p>

<div class="verdict"><b class="big">O fluxo de criação funciona, mas o grupo criado não guarda quem foi escolhido. Em notebook o formulário quase não cabe.</b><br>
Nota média geral <b>${fmt(overall)} de 5</b>. A dimensão "${data.dims[best].nome}" foi a melhor (${fmt(dimMeans[best])}) e "${data.dims[worst].nome}" a pior (${fmt(dimMeans[worst])}). Há ${count("A")} problemas de gravidade alta, ${count("M")} médios e ${count("B")} baixos. Nota: esta é a primeira rodada; nada foi alterado no protótipo por causa dela.</div>

<h2>Notas (1 a 5)</h2>
${notesTable}

<h2>O que o grupo confirmou que funciona</h2>
<ul class="ok-list">${data.funciona.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>

<h2>Evidências medidas</h2>
${measureTable}

<h2>Como o fluxo está hoje</h2>
<div class="figs">
${fig("01-lista-botao.png", "Ponto de entrada: o balão com \"+\" fica ao lado da busca, com 24×24px e sem tooltip ao receber foco.")}
${fig("02-direta-1920x1080.png", "Conversa direta a 1920×1080: cabe inteira, com paginação e botões visíveis.")}
${fig("08-selecao-multipla.png", "Grupo com 3 pessoas marcadas: não há contador nem chips de quem está selecionado.")}
${fig("09-lista-apos-criar.png", "Depois de criar o canal: o item vai ao topo da lista e a conversa abre, mas o cabeçalho diz \"7 membros\" para um canal criado com 2 pessoas.")}
</div>

<h2>Onde o grupo tropeçou</h2>
<div class="figs">
${fig("02-direta-1366x768.png", "Alta: a 1366×768 a paginação da conversa direta fica fora da área visível (528 de 780px).")}
${fig("05-canal-1366x768.png", "Alta: a 1366×768 o canal mostra 36% do formulário (528 de 1486px) e uma linha da lista de usuários.")}
${fig("06-desabilitado-sem-motivo.png", "Alta: \"Selecionar\" cinza, sem texto, tooltip ou descrição do que falta. Também há seta em \"Gerente\" e em \"Registro(s) por página\" sem função.")}
${fig("04-grupo-1366x768.png", "Média: o grupo mostra \"Onde\" com uma única opção e só a primeira linha da lista de pessoas.")}
${fig("07-vazio-busca.png", "O estado vazio da busca funciona (\"Nenhum usuário encontrado\"), mas a lista não traz cargo, setor nem presença.")}
</div>

<h2>Problemas encontrados, por gravidade</h2>
${problemCards}

<h2>Cada persona</h2>
<div class="grid">${data.personas.map(personaCard).join("")}</div>

<h2>Ordem sugerida para a próxima rodada</h2>
<ol class="next">
<li><b>Guardar os membros, a descrição e o público/privado do grupo ou canal criado</b> e exibi-los nos detalhes. É o problema que invalida o registro.</li>
<li><b>Compactar o formulário para notebook:</b> lista de pessoas com rolagem própria, busca e total sempre visíveis, paginação presa ao rodapé.</li>
<li><b>Dizer o que falta para criar</b> junto do botão, e nomear o botão pela ação (Iniciar conversa, Criar grupo, Criar canal).</li>
<li><b>Proteger o formulário:</b> confirmação ao fechar com dados, e manter a seleção ao alternar entre Grupo e Canal.</li>
<li><b>Contador e chips</b> dos selecionados em grupo e canal.</li>
<li><b>Teclado:</b> foco inicial na busca, Enter e duplo clique confirmam na conversa direta, atalho global para abrir e setas que trocam de aba.</li>
<li><b>Limpar controles sem função</b> (setas de "Gerente" e de registros por página, "Onde" com uma opção) e mostrar cargo, setor e presença na lista.</li>
<li><b>Acabamento:</b> botão de entrada com 40px e tooltip, e placeholder com contraste mínimo de 4,5:1.</li>
</ol>
<p class="sub">Dados e geradores em <code>scripts/grupo-focal-echat/</code> (<code>coletar-evidencias.cjs</code>, <code>personas.json</code>, <code>gerar-relatorio.cjs</code>). As personas são sintéticas e as notas são julgamento sobre as evidências medidas: a nota mede a coerência do protótipo com o que cada perfil precisa e não substitui teste com pessoas reais. Os cenários vêm de <code>personas_atendentes_call_center_isp.md</code> do Service Center, adaptados ao eChat.</p>
</main>
</body>
</html>`;

const out = path.join(dir, "..", "..", "feedback-grupo-focal-echat.html");
fs.writeFileSync(out, html);
console.log("gerado:", out, Math.round(html.length / 1024) + " KB");

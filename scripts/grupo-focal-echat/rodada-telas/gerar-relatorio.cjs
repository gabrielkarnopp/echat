// Gera feedback-grupo-focal-echat-telas-rodada2.html (autocontido, imagens em base64) a partir de personas.json, medidas.json,
// verificacao-correcoes.json, ../verificacao-melhorias.json e das capturas desta pasta.
// Segunda rodada de "telas do chat": reavalia depois das correções feitas a partir do relatório feedback-grupo-focal-echat-telas.html.
// Uso: node scripts/grupo-focal-echat/rodada-telas/gerar-relatorio.cjs
const fs = require("fs");
const path = require("path");

const dir = __dirname;
const readJson = (...p) => JSON.parse(fs.readFileSync(path.join(dir, ...p), "utf8"));
const data = readJson("personas.json");
const med = readJson("medidas.json");
const vCorr = readJson("verificacao-correcoes.json");
const vMelh = readJson("..", "verificacao-melhorias.json");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const img = (file, alt) => `<img alt="${esc(alt)}" src="data:image/png;base64,${fs.readFileSync(path.join(dir, file)).toString("base64")}">`;
const fig = (file, cap) => `<figure>${img(file, cap)}<figcaption>${esc(cap)}</figcaption></figure>`;

const mean = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
const fmt = (n) => n.toFixed(1).replace(".", ",");
const cls = (n) => "s" + Math.round(n);
const SEV = { A: "Alta", M: "Média", B: "Baixa" };
const STATUS = { corrigido: "Corrigido", parcial: "Em parte", pendente: "Pendente de design" };
const yes = (b) => (b === null || b === undefined ? "n/d" : b ? `<span class="ok">sim</span>` : `<span class="no">não</span>`);
const checks = (o) => Object.values(o).filter((v) => v && typeof v === "object" && "ok" in v);
const nOk = (o) => checks(o).filter((v) => v.ok).length;

// ---- Notas: agora e rodada anterior ----
const dimMeans = data.dims.map((d) => mean(data.personas.map((p) => p.notas[d.id])));
const dimMeansAntes = data.dims.map((d) => mean(data.personas.map((p) => p.notasAnteriores[d.id])));
const overall = mean(dimMeans), overallAntes = mean(dimMeansAntes);
const count = (s) => data.problemas.filter((p) => p.sev === s).length;
const delta = (a, b) => { const d = a - b; return `<small class="${d > 0 ? "up" : d < 0 ? "down" : ""}">${d > 0 ? "+" : ""}${fmt(d)}</small>`; };

const notesTable = `<table><thead><tr><th>Dimensão</th>${data.personas.map((p) => `<th>${p.nome}</th>`).join("")}<th>Média agora</th><th>Rodada anterior</th></tr></thead><tbody>${data.dims
  .map((d, i) => `<tr><td>${d.nome}</td>${data.personas.map((p) => `<td><span class="s ${cls(p.notas[d.id])}">${p.notas[d.id]}</span> <small class="prev">era ${p.notasAnteriores[d.id]}</small></td>`).join("")}<td><span class="s ${cls(dimMeans[i])}">${fmt(dimMeans[i])}</span></td><td>${fmt(dimMeansAntes[i])} ${delta(dimMeans[i], dimMeansAntes[i])}</td></tr>`)
  .join("")}<tr class="tot"><td>Média geral</td>${data.personas.map((p) => `<td>${fmt(mean(Object.values(p.notas)))} <small class="prev">era ${fmt(mean(Object.values(p.notasAnteriores)))}</small></td>`).join("")}<td><b>${fmt(overall)}</b></td><td>${fmt(overallAntes)} ${delta(overall, overallAntes)}</td></tr></tbody></table>`;

// ---- Tabelas de evidência (lidas de medidas.json) ----
const rolagemRow = (nome, m, antes) => `<tr><td>${nome}</td><td>${m.scrollTop}px de ${m.max}px</td><td>${yes(m.noFim)}</td><td>${yes(m.ultimaVisivel)}</td><td class="prev">${antes}</td></tr>`;
const rolagemTable = `<table><thead><tr><th>Situação</th><th>Rolagem</th><th>Está no fim?</th><th>Última mensagem visível?</th><th>Rodada anterior</th></tr></thead><tbody>
${rolagemRow("Website Voalle, ao abrir", med.envioERolagem.abreNoFim, "0px de 63px")}
${rolagemRow("Website Voalle, depois de enviar 1 mensagem", med.envioERolagem.depoisDeEnviar, "0px de 63px")}
${rolagemRow("Fernando, depois de enviar 12 mensagens", med.envioERolagem.depoisDe12Envios, "0px de 330px, última mensagem escondida")}
</tbody></table>`;

const antesLargura = { "1920x1080": 974, "1366x768": 420, "1280x720": 334, "1024x768": 78 };
const lw = med.larguraComPainel;
const larguraTable = `<table><thead><tr><th>Tela</th><th>Campo de texto sem painel</th><th>Campo de texto visível com Dados do usuário</th><th>Coluna da conversa visível</th><th>Como o painel abre</th><th>Rodada anterior (campo)</th></tr></thead><tbody>${Object.entries(lw)
  .map(([k, v]) => `<tr><td>${k.replace("x", "×")}</td><td>${v.campoSemPainel}px</td><td><span class="s ${v.campoVisivel < 200 ? "s1" : v.campoVisivel < 400 ? "s3" : "s4"}">${v.campoVisivel}px</span></td><td>${v.colunaVisivel}px</td><td>${v.painelSobreAConversa ? "sobre a conversa" : "ao lado"}</td><td class="prev">${antesLargura[k]}px</td></tr>`)
  .join("")}</tbody></table>
<p class="sub">"Visível" desconta o trecho coberto pelo painel: a 1280 e a 1024px o painel abre sobre a conversa, então a largura do campo por baixo dele (739 e 483px) não é a que a pessoa consegue usar.</p>`;

const fl = med.painelFlutuante, tf = med.threadFantasmaNoPainelFlutuante;
const flutuanteTable = `<table><thead><tr><th>Painel flutuante</th><th>Medida</th></tr></thead><tbody>
<tr><td>Tamanho padrão a 1366×768</td><td>${fl.painelPadrao.w}×${fl.painelPadrao.h}px; foco inicial em "${esc(fl.painelPadrao.foco)}" (o botão que abriu, não o painel)</td></tr>
<tr><td>Esc fecha o painel?</td><td>${yes(fl.escFecha)}</td></tr>
<tr><td>Conversa a 413px tem "Buscar na conversa"?</td><td>${yes(fl.estreito.temBuscaNaConversa)} <small class="prev">antes: não</small></td></tr>
<tr><td>Conversa a 413px tem o menu "Mais opções" (Dados, Tópicos, Arquivos, Fixadas)?</td><td>${yes(fl.estreito.temMenuDePaineis)} <small class="prev">antes: não</small></td></tr>
<tr><td>"Responder em thread" a 413px abre a thread?</td><td>${yes(!fl.estreito.threadSemEfeito)} (abre no painel: ${yes(tf.colunaAbertaNoEstreito)}) <small class="prev">antes: não fazia nada</small></td></tr>
<tr><td>Thread aberta continua aberta ao alargar a janela?</td><td>${yes(tf.depoisDeAlargar.colunaThread)} (largura ${tf.larguraAntes} → ${tf.depoisDeAlargar.largura}px), porque a pessoa a abriu; sem thread aberta a largura não salta (verificado em 836px)</td></tr>
<tr><td>Minimizado</td><td>${fl.minimizado.w}×${fl.minimizado.h}px, só o nome do contato</td></tr>
<tr><td>Largo com Dados do usuário, tela de 1366px</td><td>painel de ${fl.largoComPainel.w}px, campo de texto de ${fl.largoComPainel.campo}px</td></tr>
<tr><td>Largo com Dados do usuário, tela de 1024px</td><td>painel de ${fl.largoComPainel1024.w}px, campo de texto de <span class="s ${fl.largoComPainel1024.campo < 300 ? "s1" : "s4"}">${fl.largoComPainel1024.campo}px</span> <small class="prev">antes: 140px</small></td></tr>
</tbody></table>`;

const ae = med.acoesSemEfeito;
const estadoDe = (v) => (v.ausente ? "não encontrado" : v.desabilitado ? `<span class="ok">desabilitado${v.dica ? ' com a dica "Em breve"' : ""}</span>` : v.semEfeito === false ? `<span class="ok">tem efeito${v.abreSeletorDeArquivos ? " (abre o seletor de arquivos)" : v.ariaPressed ? ` (aria-pressed ${v.ariaPressed})` : ""}</span>` : `<span class="no">sem efeito visível</span>`);
const efeitoRows = [...Object.entries(ae.mensagem).map(([n, v]) => [n, "barra da mensagem", v]), ...Object.entries(ae.compositor).map(([n, v]) => [n, "compositor", v])];
const efeitoTable = `<table><thead><tr><th>Controle</th><th>Onde</th><th>Agora</th><th>Rodada anterior</th></tr></thead><tbody>${efeitoRows
  .map(([n, onde, v]) => `<tr><td>${esc(n)}</td><td>${onde}</td><td>${estadoDe(v)}</td><td class="prev">sem efeito visível</td></tr>`)
  .join("")}</tbody></table>`;

const c = med.conversaDireta.contraste, lc = med.lista.contraste, tc = med.conversaDireta.teclado;
const rt = (r) => String(r.ratio).replace(".", ",") + ":1";
const pequenosAgora = Object.entries(med.conversaDireta.alvosPequenos).filter(([k]) => !/^Digite uma mensagem/.test(k)).map(([k, v]) => `"${k}" ${v}`).join(", ") || "nenhum";
const outras = `<p class="sub">Medido no navegador (Edge/Chromium) com o protótipo real em <code>localhost:3000</code>. Outras medidas: do item da lista até o campo de texto são ${tc.paradasAteOCampo} paradas de Tab (o relatório anterior registrou 32, com a barra de ações abrindo só em 2 mensagens; agora ela abre nas ${med.conversaDireta.estruturaDaThread.totalMensagens} mensagens); foco por teclado com contorno de 2px em item da lista, filtro e "Buscar na conversa"; contraste do placeholder da busca da lista ${rt(lc.placeholderBusca)}, da lupa ${rt(lc.iconeBusca)}, do botão Enviar desabilitado ${rt(c.iconeEnviarDesabilitado)}, e dos textos principais de ${rt(c.textoBolhaAzul)} a ${rt(lc.previa)}; alvos abaixo de 24px na conversa: ${esc(pequenosAgora)}; controles do compositor com 32px e ${med.conversaDireta.barraDeAcoes.botoes.length} botões da barra de ações com 28px; região da conversa com role=log (${med.conversaDireta.regiaoAoVivo.log}) e aria-live ${med.conversaDireta.regiaoAoVivo.live}; a busca da lista por "zzz" deixa ${med.lista.buscaSemResultado.itens} itens e mostra "Nenhuma conversa encontrada"; filtros: Não lidas ${med.lista.naoLidas}, Menções ${med.lista.mencoes}; rascunho depois de trocar de conversa: "${esc(med.envioERolagem["rascunhoApósTrocar"]) || "(vazio)"}"; resposta a mensagem da Liana mostra "${esc(med.envioERolagem.respostaEmGrupo.citaAutor)}"; membros por canal: ${Object.entries(med.detalhesDoGrupo.canais).map(([k, v]) => `${esc(k)} ${v.cabecalho}`).join(", ")}.</p>`;

// ---- Cartões ----
const personaCard = (p) => `<div class="card persona" style="--c:${p.cor}">
  <div class="head"><div class="av">${p.avatar}</div><div><h3>${p.nome}</h3><div class="role">${p.papel}</div></div></div>
  <p class="ctx">${esc(p.contexto)}</p>
  <h4>O que melhorou</h4><ul>${p.gostou.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
  <h4>Problemas</h4><ul class="pl">${p.problemas.map((q) => `<li><span class="tag ${q.sev}">${SEV[q.sev]}</span>${esc(q.txt)}</li>`).join("")}</ul>
  <blockquote>“${esc(p.frase)}”</blockquote>
  <div class="mini">${data.dims.map((d) => `<span title="${d.nome}" class="s ${cls(p.notas[d.id])}">${p.notas[d.id]}</span>`).join("")}<small>média ${fmt(mean(Object.values(p.notas)))} (era ${fmt(mean(Object.values(p.notasAnteriores)))})</small></div>
</div>`;

let n = 0;
const bySev = (s) => data.problemas.filter((p) => p.sev === s);
const problemCards = ["A", "M", "B"]
  .filter((s) => bySev(s).length)
  .map((s) => `<h3 class="sevh"><span class="tag ${s}">${SEV[s]}</span> ${bySev(s).length} problema(s)</h3><div class="cons">${bySev(s)
    .map((p) => `<div class="card"><div class="n">${++n}</div><h4>${esc(p.titulo)}</h4><p><b>Quem apontou:</b> ${esc(p.quem)}</p><p><b>Evidência:</b> ${esc(p.evidencia)}</p><p class="sug"><b>Sugestão:</b> ${esc(p.sugestao)}</p></div>`)
    .join("")}</div>`)
  .join("");

const st = (k) => data.anterior.filter((a) => a.status === k).length;
const anteriorTable = `<table class="l"><thead><tr><th>#</th><th>Gravidade</th><th>Problema da rodada anterior</th><th>Situação</th><th>O que se mediu agora</th></tr></thead><tbody>${data.anterior
  .map((a, i) => `<tr><td>${i + 1}</td><td><span class="tag ${a.sev}">${SEV[a.sev]}</span></td><td>${esc(a.titulo)}</td><td><span class="st ${a.status}">${STATUS[a.status]}</span></td><td>${esc(a.nota)}</td></tr>`)
  .join("")}</tbody></table>`;

const telas = [
  ["Lista de conversas", "busca, filtros, seções, selo de não lidas, estado sem resultado, rascunho e ordem"],
  ["Conversa direta e em grupo/canal", "mensagens, horário, fixadas, menções, rolagem, cabeçalho, citação de resposta"],
  ["Compositor e ações da mensagem", "envio, @ e #, reações, favoritar, anexos, barra de ações e alcance por teclado"],
  ["Painéis laterais", "Dados do usuário, Detalhes do grupo, Tópicos, Arquivos, Fixadas, Pesquisa e Thread, a 1920, 1366, 1280 e 1024px"],
  ["Painel flutuante", "413px, largo, minimizado, 1366 e 1024px"],
  ["Nova conversa (regressão)", `${nOk(vMelh)} de ${checks(vMelh).length} verificações da primeira rodada`],
];

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Grupo focal: telas do chat do eChat, rodada 2</title>
<style>
:root{--bg:#f5f7fa;--card:#fff;--ink:#1f2933;--mut:#5b6b7a;--line:#d9e1ea;--pri:#304A64;--ok:#139661;--warn:#C48A00;--bad:#C0392B}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 "Red Hat Display",system-ui,sans-serif}
main{max-width:1080px;margin:0 auto;padding:24px 16px 48px}
h1{font-size:26px;margin:0 0 4px}h2{font-size:19px;margin:36px 0 12px}h3{margin:0;font-size:16px}
.sub{color:var(--mut);margin:8px 0 16px;font-size:14px}
.verdict{background:var(--card);border:1px solid var(--line);border-left:4px solid var(--warn);border-radius:6px;padding:14px 16px;margin:16px 0}
.verdict b.big{font-size:22px;color:var(--pri)}
table{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line);border-radius:8px;overflow:hidden;font-size:14px;margin:0 0 6px}
th,td{padding:9px 12px;text-align:center;border-bottom:1px solid var(--line);vertical-align:top}
th:first-child,td:first-child{text-align:left}
table.l td,table.l th{text-align:left}
thead th{background:var(--bg);color:var(--mut);font-weight:600}
tr.tot td{background:var(--bg)}
.s{display:inline-block;min-width:26px;padding:1px 7px;border-radius:4px;font-weight:700;color:#fff;text-align:center}
.s5,.s4{background:var(--ok)}.s3{background:var(--warn)}.s2,.s1{background:var(--bad)}
.ok{color:var(--ok);font-weight:700}.no{color:var(--bad);font-weight:700}
.prev{color:var(--mut)}small.prev{font-size:12px}
small.up{color:var(--ok);font-weight:700}small.down{color:var(--bad);font-weight:700}
.st{display:inline-block;font-size:12px;font-weight:700;border-radius:4px;padding:0 6px;color:#fff;white-space:nowrap}
.st.corrigido{background:var(--ok)}.st.parcial{background:var(--warn)}.st.pendente{background:var(--mut)}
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
ul.scope{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:10px 16px 10px 32px;margin:0}
code{background:var(--bg);padding:0 4px;border-radius:3px;font-size:13px}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0 0}
.kpi{background:var(--bg);border-radius:6px;padding:8px 12px}.kpi b{display:block;font-size:22px}.kpi span{color:var(--mut);font-size:13px}
@media (max-width:640px){th,td{padding:7px 6px;font-size:13px}.figs{grid-template-columns:1fr}}
</style>
</head>
<body>
<main>
<h1>Grupo focal sintético: telas do chat do eChat, rodada 2</h1>
<p class="sub">Segunda rodada de teste das telas do chat, feita depois das correções aplicadas a partir do relatório anterior. As mesmas 4 personas sintéticas de atendentes de provedor (ISP) usaram o protótipo real na página cheia e no painel flutuante, com medidas e capturas feitas no navegador. 09/12/2026.</p>

<div class="verdict"><b class="big">As correções funcionaram: nenhum problema de gravidade alta restou, mas 3 problemas médios continuam, todos corrigidos só em parte.</b><br>
Dos ${data.anterior.length} problemas da rodada anterior, <b>${st("corrigido")} foram corrigidos</b>, <b>${st("parcial")} em parte</b> e ${st("pendente")} depende de confirmação do design. A nota média geral subiu de <b>${fmt(overallAntes)}</b> para <b>${fmt(overall)} de 5</b>. Agora há ${count("A")} problemas de gravidade alta, ${count("M")} médios e ${count("B")} baixos. A rodada de regressão do modal "Nova conversa" passou em ${nOk(vMelh)} de ${checks(vMelh).length} verificações, e a conferência ponto a ponto das correções passou em ${nOk(vCorr)} de ${checks(vCorr).length}. Nada foi alterado no protótipo por causa desta rodada.
<div class="kpis"><div class="kpi"><b>${st("corrigido")}</b><span>corrigidos</span></div><div class="kpi"><b>${st("parcial")}</b><span>corrigidos em parte</span></div><div class="kpi"><b>${st("pendente")}</b><span>pendente de design</span></div><div class="kpi"><b>${count("A")} / ${count("M")} / ${count("B")}</b><span>problemas alta / média / baixa</span></div></div></div>

<h2>O que foi avaliado</h2>
<ul class="scope">${telas.map(([a, b]) => `<li><b>${a}:</b> ${b}</li>`).join("")}</ul>
<p class="sub">Atenção ao ler a conferência das correções: na primeira execução o teste "campo de texto legível a 1280 e 1024px" medira a largura do campo por baixo do painel e passou. Medindo o trecho que fica visível, a 1024px ele falha (95px). Esta rodada já usa a medida corrigida.</p>

<h2>Notas (1 a 5)</h2>
${notesTable}
<p class="sub">As notas são julgamento sobre as evidências medidas e comparam com a rodada anterior no mesmo escopo.</p>

<h2>O que mudou desde a rodada anterior</h2>
${anteriorTable}

<h2>O que o grupo confirmou que funciona</h2>
<ul class="ok-list">${data.funciona.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>

<h2>Evidências medidas</h2>
<h3 class="sevh">A conversa acompanha a última mensagem?</h3>
${rolagemTable}
<h3 class="sevh">Quanto sobra para a conversa quando um painel lateral está aberto?</h3>
${larguraTable}
<h3 class="sevh">Painel flutuante</h3>
${flutuanteTable}
<h3 class="sevh">Controles testados por clique</h3>
${efeitoTable}
${outras}

<h2>Como as telas estão hoje</h2>
<div class="figs">
${fig("03-conversa-direta.png", "Página cheia a 1366×768: lista, conversa direta com separador \"Hoje\" e horário em cada mensagem, e compositor com ferramentas de 32px.")}
${fig("14-detalhes-do-grupo.png", "Detalhes do grupo: cada canal tem seus membros (aqui, 7 em Website Voalle) e o avatar do canal não mostra ponto de presença.")}
${fig("08-painel-perfil.png", "Dados do usuário aberto ao lado da conversa a 1366px: sobram 420px para a conversa, e o painel recebe o foco.")}
${fig("18-flutuante-lista.png", "Painel flutuante no tamanho padrão (413×752px): lista com busca, filtros e conversas.")}
</div>

<h2>O que a rodada anterior apontou e agora funciona</h2>
<div class="figs">
${fig("05c-conversa-apos-12-envios.png", "Depois de 12 envios a conversa acompanha e a última mensagem aparece (rolagem 758 de 758px).")}
${fig("04-acoes-da-mensagem.png", "A barra de ações da primeira mensagem abre dentro da área de rolagem, sem corte.")}
${fig("24-foco-item-lista.png", "Com o foco do teclado no item da lista aparece o contorno azul de 2px.")}
${fig("06-resposta-em-grupo.png", "Responder à Liana mostra \"Respondendo a Liana\".")}
${fig("26-thread-fantasma.png", "A thread aberta pela pessoa continua aberta ao alargar o painel flutuante (413 → 1241px); não há mais estado escondido.")}
${fig("19-flutuante-conversa-estreita.png", "No painel flutuante a 413px a conversa tem \"Voltar\", lupa e menu \"Mais opções\".")}
${fig("12-painel-pesquisa.png", "A pesquisa mostra autor, dia e horário e destaca o termo.")}
${fig("01-lista-busca-vazia.png", "A busca \"zzz\" avisa \"Nenhuma conversa encontrada\" e oferece \"Nova conversa\".")}
</div>

<h2>Onde o grupo ainda tropeça</h2>
<div class="figs">
${fig("17-painel-1024x768.png", "Média: a 1024×768 o painel Dados do usuário cobre a conversa e sobram 112px de coluna e 95px de campo de texto visíveis.")}
${fig("10-painel-arquivos.png", "Baixa: Arquivos de uma conversa sem arquivos mostra \"Nenhum resultado encontrado\" sem pesquisa.")}
${fig("06-resposta-em-grupo.png", "Baixa: a lista mostra 10h30 em todas as conversas, mesmo quando a última mensagem é de outro horário (Fernando e UI/UX: 10h26).")}
</div>

<h2>Problemas encontrados, por gravidade</h2>
${problemCards}

<h2>Cada persona</h2>
<div class="grid">${data.personas.map(personaCard).join("")}</div>

<h2>Ordem sugerida para a próxima rodada</h2>
<ol class="next">
<li><b>Painel lateral em janela pequena:</b> abaixo de cerca de 1300px esconder a lista ou fazer o painel ocupar a coluna da conversa, com "Voltar". É o que menos mudou: a 1024px sobram 95px de campo, contra 78px antes.</li>
<li><b>Teclado na conversa:</b> setas entre mensagens com a barra de ações só na mensagem focada, e um atalho "Ir para o campo de mensagem" (hoje são 76 Tabs).</li>
<li><b>Painel flutuante:</b> levar o foco para dentro ao abrir, fechar com Esc e devolver o foco ao botão "Abrir eChat".</li>
<li><b>Textos e dados de exemplo:</b> "Esta conversa ainda não tem arquivos" separado de "Nenhum resultado", e horário da lista derivado da última mensagem.</li>
<li><b>Acabamento:</b> selos de não lidas em 12px, área do redimensionar com 24px, contraste do ícone Enviar desabilitado e nome (aria-label) e h2 para lista e conversa.</li>
<li><b>Confirmar com o design:</b> o selo de não lidas no ícone "Elleven" ou no ícone do eChat.</li>
</ol>
<p class="sub">Dados e geradores em <code>scripts/grupo-focal-echat/rodada-telas/</code> (<code>coletar-evidencias.cjs</code>, <code>verificar-correcoes.cjs</code>, <code>personas.json</code>, <code>medidas.json</code>, <code>gerar-relatorio.cjs</code>). As personas são sintéticas e as notas são julgamento sobre as evidências medidas: a nota mede a coerência do protótipo com o que cada perfil precisa e não substitui teste com pessoas reais. Os dados de Arquivos, Tópicos, Membros e os horários da lista vêm de mocks, então parte dos achados sobre conteúdo reflete os dados de exemplo e não o comportamento final. O coletor foi ajustado a esta rodada para acompanhar a interface atual (textos, controles desabilitados, títulos h2, medida do campo visível, limite de Tab). Os cenários vêm de <code>personas_atendentes_call_center_isp.md</code> do Service Center, adaptados ao eChat, as mesmas quatro personas das rodadas anteriores. O relatório da rodada anterior continua em <code>feedback-grupo-focal-echat-telas.html</code>.</p>
</main>
</body>
</html>`;

const out = path.join(dir, "..", "..", "..", "feedback-grupo-focal-echat-telas-rodada2.html");
fs.writeFileSync(out, html);
console.log("gerado:", out, Math.round(html.length / 1024) + " KB");

# Teste de usabilidade com grupos focais fictícios — eChat

> **Atenção:** os grupos, participantes e falas abaixo são **simulados**. Não são dados de pesquisa real.
> Servem para levantar hipóteses e priorizar o que validar com usuários de verdade.
> Os achados marcados com 📍 foram **confirmados lendo o código**. Os demais são hipóteses de comportamento.

- **Data:** 2026-12-16
- **Objeto:** protótipo eChat (painel flutuante + página cheia), dados mockados
- **Método:** grupo focal moderado com tarefas guiadas e think-aloud. Severidade pela escala de Nielsen (0–4).

## 1. Grupos

| Grupo | Perfil | Nº | Foco |
|---|---|---|---|
| **G1 – Atendentes** | Suporte N1/N2, usam chat o dia todo, 40+ conversas/dia | 6 | Velocidade, atalhos, volume de conversas |
| **G2 – Supervisores** | Líderes de equipe, acompanham canais e protocolos | 5 | Organização, grupos/canais, busca, arquivos |
| **G3 – Iniciantes** | Pouco contato com chat corporativo (financeiro, administrativo) | 5 | Descoberta, vocabulário, medo de errar |
| **G4 – Acessibilidade** | Teclado e leitor de tela (2), baixa visão (1), uso em tela touch (1) | 4 | Operabilidade sem mouse/hover |

## 2. Tarefas

| # | Tarefa | Onde |
|---|---|---|
| T1 | Iniciar conversa direta com um colega | Modal "Nova conversa" |
| T2 | Criar um grupo e um canal público | Modal "Nova conversa" |
| T3 | Responder a uma mensagem específica e abrir uma thread | Ações da mensagem |
| T4 | Achar uma mensagem antiga e um arquivo | Busca da lista / painel lateral |
| T5 | Fixar uma mensagem e uma conversa | Ações da mensagem / menu do item |
| T6 | Silenciar, arquivar e marcar como não lida | Menu do item da lista |
| T7 | Ver lista e conversa lado a lado | Redimensionar painel |
| T8 | Mencionar uma pessoa e marcar um protocolo | Composer |

## 3. Resultado por tarefa (simulado)

| Tarefa | G1 | G2 | G3 | G4 | Observação |
|---|---|---|---|---|---|
| T1 Conversa direta | ✅ 6/6 | ✅ 5/5 | ✅ 5/5 | ✅ 4/4 | Fluxo mais claro do protótipo |
| T2 Grupo/canal | ⚠️ 4/6 | ⚠️ 3/5 | ❌ 1/5 | ⚠️ 3/4 | Diferença Grupo × Canal e botão "Selecionar" |
| T3 Responder/thread | ✅ 6/6 | ✅ 5/5 | ⚠️ 3/5 | ❌ 1/4 | Barra de ações aparece só em hover/foco |
| T4 Buscar | ⚠️ 3/6 | ⚠️ 2/5 | ⚠️ 2/5 | ✅ 3/4 | Dois campos de busca com escopos diferentes |
| T5 Fixar | ⚠️ 4/6 | ✅ 4/5 | ⚠️ 2/5 | ✅ 3/4 | "Fixar no Início" × "Fixar mensagem" |
| T6 Organizar lista | ✅ 6/6 | ⚠️ 3/5 | ⚠️ 2/5 | ⚠️ 2/4 | Arquivar sem feedback nem desfazer |
| T7 Lado a lado | ❌ 1/6 | ❌ 1/5 | ❌ 0/5 | ❌ 0/4 | Só existe arrastando a borda de 6 px |
| T8 @ e # | ✅ 6/6 | ✅ 4/5 | ⚠️ 3/5 | ✅ 3/4 | Botões "@" e "#" ajudam; "#" soa vago |

Legenda: ✅ concluiu sem ajuda · ⚠️ concluiu com hesitação ou ajuda · ❌ maioria não concluiu.

## 4. Achados priorizados

### Severidade 3 — Grave

**A1. O painel lado a lado não é descobrível (T7)** 📍
O modo "lista + conversa" só liga ao arrastar a borda esquerda, uma alça de 6 px sem ícone (`ChatPanel.tsx:51-70`, `useChatPanel.ts:282`). Ninguém percebeu a alça. Sem botão de expandir e sem acesso por teclado (a alça do painel não tem `tabIndex`, diferente da alça do composer).
> G1: "Eu fico voltando pra lista toda hora. Achei que não tinha jeito."
> **Correção:** botão "Expandir" no cabeçalho (ao lado de Minimizar) e alça focável com setas.

**A2. Ações da mensagem só aparecem em hover/foco (T3, G4)** 📍
`ChatBubble.tsx:68` mostra a barra apenas em `:hover`/`:focus-within`. Em tela touch ela nunca aparece. No teclado só aparece depois de focar o balão, e o usuário não sabe disso.
> G4 (touch): "Toquei na mensagem e nada aconteceu."
> **Correção:** alternativa visível no touch (toque longo ou botão "⋮") e dica de teclado.

**A3. Arquivar não dá feedback nem desfazer (T6)** 📍
`handleToggleContactArchive` só alterna o id, e a conversa some da lista na hora (`useChatPanel.ts:261-264`). Não há aviso nem "Desfazer", e "Arquivadas" fica em outra área do app.
> G3: "Sumiu. Apaguei sem querer?"
> **Correção:** snackbar "Conversa arquivada · Desfazer".

**A4. "Selecionar" como botão de criar grupo/canal (T2)** 📍
Em Grupo e Canal o botão final é "Selecionar" (`chat.newChat.confirm`), mas a ação cria algo. A diferença entre Grupo e Canal não é explicada, e "Onde" e "Público: aparece em Explorar canais de {context}" são vagos.
> G3: "Selecionar o quê? Já selecionei as pessoas."
> **Correção:** "Criar grupo" / "Criar canal", um resumo de uma linha em cada aba e "Onde" → "Contexto".

**A5. Não dá para editar nem apagar mensagem enviada**
O menu de ações não tem editar nem excluir. Os grupos perguntaram na hora do envio com erro de digitação, e Enter envia direto (`ChatComposer.tsx:122`).
> G1: "Mandei pro cliente errado e agora?"
> **Correção:** editar e excluir nas próprias mensagens, ou ao menos desfazer por alguns segundos.

### Severidade 2 — Moderado

| # | Achado | Evidência | Sugestão |
|---|---|---|---|
| A6 | A busca da lista só olha **nome e prévia**; não acha texto de mensagens antigas (T4) 📍 | `useChatPanel.ts:265` | Rotular "Buscar pessoas e conversas" é fiel, mas o usuário espera tudo. Oferecer "Buscar nas mensagens" a partir dos resultados vazios. |
| A7 | Busca sem normalização de acento: "conexao" não acha "conexão" 📍 | `useChatPanel.ts:265,503` | Normalizar com `normalize("NFD")`. |
| A8 | Diálogo de descarte inverte o significado: "Cancelar" mantém o rascunho e "Sim, desejo excluir!" descarta 📍 | `chat.newChat.discard` | Botões "Continuar editando" e "Descartar". Título "Descartar conversa?". |
| A9 | Vocabulário de fixar: "Fixar no Início", "Fixar mensagem", seção "Fixado", "Mensagens fixadas" 📍 | `pt-BR.json:206,246,154` | "Início" é a home do app, não da lista. Usar "Fixar no topo" para conversas. |
| A10 | "Abrir no lugar" como título do menu do painel lateral 📍 | `chat.menu.title` | Jargão. Usar "Ver" ou "Painel lateral". |
| A11 | 5 controles desabilitados com "Em breve" (formatação, ditar, gravar, encaminhar, mais reações) 📍 | `ChatComposer.tsx:22,26,27`, `ChatMessageActions.tsx:20,55` | Ruído e dica só no hover. Esconder o que não funciona, ou concentrar num menu "Em breve". |
| A12 | Enter envia e Shift+Enter quebra linha, sem nenhuma dica | `ChatComposer.tsx:122` | Dica discreta no placeholder ou tooltip do Enviar. |
| A13 | No modo estreito, abrir perfil/arquivos/thread **substitui** a conversa inteira | `useChatPanel.ts:299` | O usuário perde o contexto. Manter o botão Voltar bem visível e lembrar a conversa no título do painel. |

### Severidade 1 — Cosmético

- A14. O título "Nova conversa" aparece no botão da lista e no modal, mas o modal também cria grupo e canal. Considerar "Nova conversa ou grupo".
- A15. O anexo vira mensagem com 📎 e nome, sem progresso nem pré-visualização (limite do protótipo, mas dá a falsa impressão de envio concluído).
- A16. "#" para protocolo: G3 não sabia o que é "protocolo" no chat. Pedir um exemplo no tooltip.

## 5. O que funcionou bem

- Iniciar conversa direta (T1) foi unânime e rápido nos quatro grupos.
- Os botões "@" e "#" no composer ajudaram quem não conhecia o gatilho por digitação (G3).
- Rascunho por conversa e prévia "Rascunho:" na lista (G1 elogiou muito).
- Filtros "Todas / Não lidas / Menções" foram entendidos sem explicação.
- Os rótulos acessíveis nas ações (`aria-label`) deixaram o leitor de tela (G4) navegar o composer bem.

## 6. Pontuação heurística (0–10)

| Heurística | Nota | Principal motivo |
|---|---|---|
| H1 Status do sistema | 6 | Arquivar/silenciar sem confirmação |
| H2 Linguagem do usuário | 6 | "Selecionar", "Abrir no lugar", "Fixar no Início" |
| H3 Controle e liberdade | 5 | Sem desfazer, editar ou excluir mensagem |
| H4 Consistência | 7 | Fixar tem três nomes |
| H5 Prevenção de erros | 6 | Enter envia direto, sem desfazer |
| H6 Reconhecimento | 7 | Bom uso de ícones com rótulo |
| H7 Eficiência | 6 | Falta atalho; lado a lado escondido |
| H8 Minimalismo | 6 | Controles "Em breve" |
| H9 Recuperação de erros | 7 | Estados vazios claros |
| H10 Ajuda | 5 | Nenhuma dica de Enter/Shift+Enter/@/# |
| **Geral** | **6,1 / 10** | |

## 7. Ordem sugerida de correção

1. Textos: A4, A8, A9, A10 (só `messages/pt-BR.json`, baixo risco, ganho imediato).
2. A3 snackbar com desfazer ao arquivar/silenciar.
3. A1 botão de expandir painel e alça acessível.
4. A2 ações da mensagem no touch.
5. A7 busca sem acento e A6 escopo da busca.
6. A11/A12 limpeza de controles desabilitados e dicas de teclado.
7. A5 editar/excluir mensagem (maior esforço, definir com produto).

## 8. Próximo passo

Validar A1, A2, A3 e A4 com 5 usuários reais (um por grupo, mais um extra de G3). São os de maior severidade e os mais fáceis de confirmar em 20 minutos de sessão.

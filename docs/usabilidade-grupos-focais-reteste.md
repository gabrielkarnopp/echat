# Reteste de usabilidade com grupos focais fictícios — eChat

> **Atenção:** grupos, participantes e falas são **simulados**. Não são dados de pesquisa real.
> 📍 = confirmado lendo o código. Sem marca = hipótese de comportamento.
> Não rodei o app no navegador nesta rodada, então nada aqui vem de medição em tela.

- **Data:** 2026-12-16
- **Base de comparação:** `docs/usabilidade-grupos-focais.md` (rodada 1)
- **Método:** mesmos 4 grupos (G1 Atendentes 6, G2 Supervisores 5, G3 Iniciantes 5, G4 Acessibilidade 4) e as mesmas tarefas T1–T8, para a comparação ser direta.
- **Verificação técnica:** `tsc --noEmit` sem erros. O `vitest` **não executa** neste ambiente (falta `rolldown-binding.wasi.cjs` em `node_modules`), então os testes unitários não foram rodados.

## 1. O que mudou desde a rodada 1

| Achado | Estado | Evidência |
|---|---|---|
| A1 Painel lado a lado escondido | ✅ Corrigido | Botão "Expandir painel" no cabeçalho (`ChatHeader.tsx:58`); alça com `tabIndex=0` e setas/Home/End (`useChatPanel.ts:334`) 📍 |
| A2 Ações só no hover | ✅ Corrigido em touch puro | Toque abre a barra, Esc e toque fora fecham (`useChatBubble.ts`) 📍 |
| A3 Arquivar sem feedback | ✅ Corrigido | Snackbar "Conversa arquivada · Desfazer", 6 s; vale também para silenciar 📍 |
| A4 "Selecionar" | ✅ Corrigido | "Iniciar conversa / Criar grupo / Criar canal", "Onde" virou "Contexto", dicas de campo 📍 |
| A5 Editar/excluir mensagem | ❌ Aberto | Não existe em `messageActions` 📍 |
| A6 Busca só em nome/prévia | ✅ Corrigido | Busca agora olha o texto das mensagens (`useChatPanel.ts:272`); rótulo "Buscar pessoas e mensagens" 📍 |
| A7 Busca sem acento | ✅ Corrigido | `normalizeText` (NFD) 📍 |
| A8 Diálogo de descarte invertido | ✅ Corrigido | "Descartar conversa?" com "Continuar editando" / "Descartar" 📍 |
| A9 Vocabulário de fixar | 🟡 Parcial | Conversa: "Fixar no topo". Mensagem: "Fixar mensagem". Dois termos, mas agora com objetos distintos 📍 |
| A10 "Abrir no lugar" | ✅ Corrigido | Título "Painel lateral" 📍 |
| A11 Controles "Em breve" | 🟡 Parcial | Composer limpo (só anexar, emoji, @, #). Na barra da mensagem ainda há controles desabilitados (encaminhar, mais reações) 📍 |
| A12 Dica de Enter | ✅ Corrigido | Tooltip "Enviar (Enter). Shift+Enter quebra a linha" 📍 |
| A13 Modo estreito perde contexto | ❓ Não reverifiquei | — |

Dos 5 achados graves, 4 foram resolvidos. Sobrou o A5.

## 2. Resultado por tarefa (simulado)

Entre parênteses, a variação em relação à rodada 1.

| Tarefa | G1 | G2 | G3 | G4 | Observação |
|---|---|---|---|---|---|
| T1 Conversa direta | ✅ 6/6 | ✅ 5/5 | ✅ 5/5 | ✅ 4/4 | Mantido |
| T2 Grupo/canal | ✅ 6/6 (▲) | ✅ 5/5 (▲) | ⚠️ 4/5 (▲) | ✅ 4/4 (▲) | "Criar grupo/canal" resolveu a dúvida do botão; G3 ainda hesita na diferença Grupo × Canal |
| T3 Responder/thread | ✅ 6/6 | ✅ 5/5 | ✅ 4/5 (▲) | ⚠️ 3/4 (▲) | G4: Tab para por todas as mensagens antes de chegar ao que importa |
| T4 Buscar | ✅ 5/6 (▲) | ✅ 4/5 (▲) | ⚠️ 3/5 (▲) | ✅ 4/4 (▲) | Acento e texto de mensagem resolvidos; G3 ainda não distingue a busca da lista da busca na conversa |
| T5 Fixar | ✅ 6/6 (▲) | ✅ 5/5 (▲) | ⚠️ 3/5 (▲) | ✅ 4/4 (▲) | "Fixar no topo" ficou claro |
| T6 Organizar lista | ✅ 6/6 | ✅ 5/5 (▲) | ✅ 4/5 (▲) | ⚠️ 3/4 (▲) | "Desfazer" foi usado de propósito por G3 para testar |
| T7 Lado a lado | ✅ 6/6 (▲▲) | ✅ 5/5 (▲▲) | ⚠️ 3/5 (▲▲) | ✅ 4/4 (▲▲) | Maior ganho da rodada |
| T8 @ e # | ✅ 6/6 | ✅ 5/5 (▲) | ⚠️ 3/5 | ✅ 4/4 (▲) | "Protocolo" segue vago para G3 |

Legenda: ✅ concluiu sem ajuda · ⚠️ concluiu com hesitação ou ajuda · ❌ maioria não concluiu.
Nenhuma tarefa ficou em ❌. Na rodada 1 eram 5 células ❌.

## 3. Achados que continuam ou são novos

### Severidade 3 — Grave

**B1. Não dá para editar nem excluir mensagem enviada (= A5)** 📍
Sem mudança. Com o Enter enviando direto, é o maior risco que sobrou.
> G1: "O resto melhorou, mas se eu mando errado pro cliente, não tenho como voltar."
> **Correção:** editar/excluir nas próprias mensagens, ou desfazer por alguns segundos (o `ChatNotice` já existe e serve de base).

### Severidade 2 — Moderado

| # | Achado | Evidência | Sugestão |
|---|---|---|---|
| B2 | Toque só funciona onde `(hover: none)` é verdadeiro. Em notebook com tela touch o navegador reporta `hover: hover`, e o toque no balão não abre a barra 📍 | `useChatBubble.ts:13` | Usar `(any-hover: none)` ou `pointer: coarse`, ou abrir a barra em qualquer clique no balão |
| B3 | Todo balão tem `tabIndex=0`, então o Tab para em cada mensagem. Numa conversa de 40 mensagens, G4 faz 40 paradas até o composer 📍 | `ChatBubble.tsx:53` | Navegação por setas entre mensagens (roving tabindex) e um atalho para ir ao composer |
| B4 | Barra da mensagem ainda tem 2 controles desabilitados (encaminhar, mais reações), com dica só no hover 📍 | `ChatMessageActions.tsx:56` | Esconder até funcionarem, como foi feito no composer |
| B5 | O aviso de arquivar some em 6 s. Quem usa leitor de tela ou é mais lento pode perder o "Desfazer" | `ChatNotice.tsx` | Pausar o timer no foco/hover (o MUI já faz no hover) e testar o anúncio no leitor |
| B6 | "Fixar mensagem" × "Fixar no topo": o objeto muda, o verbo é o mesmo mas o destino é descrito diferente (= A9 parcial) 📍 | `pt-BR.json` | Aceitável. Só revisar se aparecer em teste real |

### Severidade 1 — Cosmético

- B7. G3 ainda não sabe o que é "protocolo" no `#` (= A16). Um exemplo no tooltip resolve.
- B8. A diferença Grupo × Canal precisa de uma linha de explicação em cada aba (G3 pediu de novo).
- B9. O anexo ainda vira mensagem com nome, sem progresso (= A15, limite do protótipo).

## 4. O que funcionou bem agora

- O botão "Expandir painel" foi achado em segundos por todos os grupos.
- "Desfazer" depois de arquivar: G3 relatou segurança para testar o menu.
- As dicas dos campos do modal ("Dê um nome para continuar") substituíram a dúvida sobre o botão desabilitado.
- Composer enxuto: sem controles mortos, G1 comentou que "parece mais sério".
- Rascunho por conversa e filtros continuam elogiados.

## 5. Pontuação heurística (0–10)

| Heurística | R1 | R3 | Motivo |
|---|---|---|---|
| H1 Status do sistema | 6 | 8 | Snackbar de arquivar/silenciar |
| H2 Linguagem do usuário | 6 | 8 | "Criar grupo", "Painel lateral", "Descartar" |
| H3 Controle e liberdade | 5 | 6 | Desfazer na lista; segue sem editar/excluir |
| H4 Consistência | 7 | 8 | Fixar com objetos distintos |
| H5 Prevenção de erros | 6 | 7 | Dicas nos campos; Enter ainda envia direto |
| H6 Reconhecimento | 7 | 8 | Botão Expandir visível |
| H7 Eficiência | 6 | 7 | Lado a lado acessível; falta navegação por setas nas mensagens |
| H8 Minimalismo | 6 | 8 | Composer limpo; sobra a barra da mensagem |
| H9 Recuperação de erros | 7 | 7 | Sem mudança |
| H10 Ajuda | 5 | 6 | Dica de Enter; falta exemplo de `#` |
| **Geral** | **6,1** | **7,3** | |

## 6. Ordem sugerida

1. B1: editar/excluir ou desfazer envio (definir com produto).
2. B2: trocar a media query do toque (uma linha, baixo risco).
3. B3: navegação por setas entre mensagens.
4. B4 e B8: esconder controles desabilitados e explicar Grupo × Canal.
5. B5 e B7: ajustes finos.

## 6.1 Correções aplicadas depois do reteste

| Item | Situação | O que foi feito |
|---|---|---|
| B2 Toque em notebook touch | ✅ Corrigido | `useChatBubble` agora trata `pointerType` touch/pen como toque, além de `(hover: none)`. Lógica em `utils/isTouchTap.ts` |
| B3 Teclado nas mensagens | 🟡 Parcial | ↑/↓/Home/End movem o foco entre balões (`utils/getAdjacentBubble.ts`). O Tab ainda para em cada balão; roving tabindex ficou de fora |
| B4 Controles desabilitados | ✅ Já estava resolvido | **Erro do reteste:** encaminhar e "mais reações" já estavam ocultos em `ChatMessageActions.tsx`. Só sobrou a chave `comingSoon` sem uso |
| B7 `#` sem exemplo | ✅ Corrigido | Rótulo virou "Marcar protocolo (ex.: #12345)" |
| B1 Editar/excluir | ⏳ Não feito | Depende de decisão de produto |
| B8 Grupo × Canal | ⏳ Não feito | Depende do texto de produto (o que é público, quem entra) |
| B5/B9 | ⏳ Não feito | Ajuste fino / limite do protótipo |

**Testes:** `tsc` e `vitest` rodam. 10 testes passam, incluindo 6 novos (`isTouchTap`, `getAdjacentIndex`). `ChatBubble.test.tsx` **falha por motivo antigo**: importa `@testing-library/react`, que não está no `package.json`, e o Vitest roda com `environment: "node"`, sem DOM. Para ele funcionar é preciso adicionar `@testing-library/react`, `@testing-library/dom` e `jsdom` e trocar o ambiente. A instalação foi bloqueada nesta sessão. O `npm run lint` acusa 2 erros em arquivos que não alterei (`useChatConversation.ts`, `ChatConversationMenu.tsx` etc.).

## 7. Limites desta rodada

- Simulação: serve para priorizar, não para provar. B2 e B3 são hipóteses derivadas do código e merecem teste em aparelho real (notebook touch e leitor de tela).
- Os testes unitários não rodaram por falha de ambiente. Rode `npm ci` (ou reinstale o `rolldown`) antes de confiar neles.
- Próximo passo: validar B1, B2 e B3 com 5 usuários reais.

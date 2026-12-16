import type { ChatContact, ChatGroupDetails, ChatMessage, ChatMessageReply, ChatPinnedMessage, ChatProfile, ChatTopic } from "../ChatPanel.types";
import { formatMessageTime } from "../components/ChatConversation/utils/formatMessageTime";
import { getInitials } from "../components/ChatConversation/utils/getInitials";
import { CHAT_MEMBER_COLOR, CHAT_MEMBER_TEXT_COLOR, CHAT_USER } from "./configChatPanel";

// Base fictícia do chat: conversas diretas, grupos (privados) e canais (públicos).
// Todas as datas são relativas a "hoje", e cada conversa cobre mais de duas semanas de histórico.
// "Grupo" e "canal" usam kind "channel"; o que os diferencia é `isPublic` em CHAT_GROUPS.

interface ItemOpts {
  sender?: string;
  /** Mensagem que menciona o usuário (balão amarelo). */
  mention?: boolean;
  /** Mensagem favoritada pelo usuário. */
  fav?: boolean;
  /** Mensagem fixada na conversa. */
  pin?: boolean;
  reply?: ChatMessageReply;
}

// [horário "HH:mm", autor, texto, autor da mensagem em grupo (string) ou opções].
type Item = [time: string, author: ChatMessage["author"], text: string, extra?: string | ItemOpts];
interface DayBlock {
  daysAgo: number;
  items: Item[];
}

const d = (daysAgo: number, items: Item[]): DayBlock => ({ daysAgo, items });

function timestamp(daysAgo: number, time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hours, minutes, 0, 0);
  return date.getTime();
}

interface Built {
  messages: ChatMessage[];
  favoriteIds: string[];
  pinnedIds: string[];
}

function build(prefix: string, days: DayBlock[]): Built {
  const messages: ChatMessage[] = [];
  const favoriteIds: string[] = [];
  const pinnedIds: string[] = [];
  days.forEach((day) =>
    day.items.forEach(([time, author, text, extra]) => {
      const opts: ItemOpts = typeof extra === "string" ? { sender: extra } : (extra ?? {});
      const id = `${prefix}-${messages.length}`;
      messages.push({
        id,
        author,
        text,
        sentAt: timestamp(day.daysAgo, time),
        ...(opts.sender ? { sender: opts.sender } : {}),
        ...(opts.mention ? { mention: true } : {}),
        ...(opts.reply ? { replyTo: opts.reply } : {}),
      });
      if (opts.fav) favoriteIds.push(id);
      if (opts.pin) pinnedIds.push(id);
    }),
  );
  return { messages, favoriteIds, pinnedIds };
}

// Horário da lista: hoje "10h30", ontem "Ontem" e antes disso "dd/MM".
function listTime(sentAt: number): string {
  const startOfDay = (ts: number) => new Date(ts).setHours(0, 0, 0, 0);
  const diff = Math.round((startOfDay(Date.now()) - startOfDay(sentAt)) / 86_400_000);
  if (diff <= 0) return formatMessageTime(sentAt);
  if (diff === 1) return "Ontem";
  const date = new Date(sentAt);
  return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`;
}

interface Seed {
  contact: Omit<ChatContact, "preview" | "time">;
  days: DayBlock[];
}

// A ordem do array é a ordem da lista (as fixadas sobem para o topo no hook).
const SEEDS: Seed[] = [
  // ───────────── Conversas diretas ─────────────
  {
    contact: { id: "fernando", name: "Rodrigo Albuquerque Teles Maia", initials: "RM", color: "#E9786B", online: true, kind: "direct" },
    days: [
      d(26, [
        ["09:12", "other", "Bom dia, Davi! Preciso de uma ajuda com o fluxo de login do portal."],
        ["09:20", "me", "Bom dia, Rodrigo! Claro, o que está acontecendo?"],
        ["09:31", "other", "O token expira antes do tempo e o usuário cai da sessão."],
        ["09:45", "me", "Vou olhar os logs e te retorno hoje."],
      ]),
      d(25, [
        ["14:05", "me", "Achei: o refresh estava usando o fuso errado. Já abri a correção."],
        ["14:12", "other", "Excelente, obrigado! 🙌", { fav: true }],
      ]),
      d(19, [
        ["10:02", "other", "Conseguimos marcar a revisão do layout da listagem de chats?"],
        ["10:10", "me", "Pode ser quinta às 15h."],
        ["10:11", "other", "Fechado, mando o convite."],
      ]),
      d(12, [
        ["15:40", "other", "Revisão ótima! Só ajustar o espaçamento entre os itens e o badge de não lidas."],
        ["15:52", "me", "Anotado. Faço os dois ajustes ainda esta semana."],
      ]),
      d(5, [
        ["11:20", "other", "Bom dia, Davi! Conseguiu olhar o layout da listagem de chats?"],
        ["11:34", "me", "Bom dia! Consegui sim, já está implementado com os estados de hover e selecionado."],
        ["11:36", "other", "Perfeito. E o menu da coluna da direita, já está pronto?"],
        ["11:41", "me", "Está. Dados do usuário, Tópicos e Arquivos já trocam a coluna.", { pin: true }],
        ["11:50", "other", "Show! Vou revisar ainda hoje e te passo o feedback.", { pin: true }],
      ]),
      d(0, [
        ["10:05", "me", "Combinado, qualquer ajuste é só falar 🙂"],
        ["10:30", "other", "tesss"],
      ]),
    ],
  },
  {
    contact: { id: "bruna", name: "Tatiane Cordeiro", initials: "TC", color: "#7B7BE8", online: true, kind: "direct", unread: true, unreadCount: 1 },
    days: [
      d(22, [
        ["08:50", "other", "Davi, bom dia! Tem como me mandar o link do ambiente de testes?"],
        ["08:58", "me", "Bom dia, Tatiane! Te mando agora."],
        ["09:00", "me", "https://homolog.exemplo.com.br/designLab", { fav: true }],
        ["09:03", "other", "Recebi, valeu!"],
      ]),
      d(14, [
        ["16:10", "other", "Os textos da página de integrações já estão no documento compartilhado."],
        ["16:25", "me", "Vi, vou revisar amanhã cedo."],
      ]),
      d(8, [
        ["09:30", "me", "Revisei os textos, deixei três comentários no documento."],
        ["09:48", "other", "Perfeito, ajusto e te aviso."],
      ]),
      d(2, [
        ["17:02", "other", "Ajustes feitos! Pode dar uma última olhada?"],
        ["17:15", "me", "Olhei, está ótimo. Pode publicar."],
      ]),
      d(0, [["09:42", "other", "Publicado! Obrigada pela ajuda 💙"]]),
    ],
  },
  {
    contact: { id: "diego", name: "Leandro Quintana Borges", initials: "LB", color: "#355371", online: false, kind: "direct" },
    days: [
      d(28, [
        ["13:15", "other", "Davi, o endpoint de protocolos está retornando 500 em homologação."],
        ["13:22", "me", "Vou investigar agora, me dá uns minutos."],
        ["13:50", "me", "Era um campo nulo no filtro por setor. Corrigido e publicado.", { pin: true }],
        ["13:55", "other", "Funcionando aqui. Obrigado!"],
      ]),
      d(20, [
        ["10:00", "other", "Podemos pareamento na quinta sobre a paginação da lista de usuários?"],
        ["10:08", "me", "Podemos! 14h fica bom pra você?"],
        ["10:09", "other", "Fica ótimo. 👍"],
      ]),
      d(13, [
        ["14:00", "other", "Pareamento rendeu bastante. Vou abrir a PR com o que combinamos."],
        ["18:20", "other", "PR aberta, quando puder dá uma olhada.", { fav: true }],
      ]),
      d(11, [["09:10", "me", "Aprovei com dois comentários pequenos."]]),
      d(4, [
        ["11:00", "other", "Merge feito, a paginação já está em produção."],
        ["11:05", "me", "Show! Vou acompanhar as métricas hoje."],
      ]),
    ],
  },
  {
    contact: { id: "angelica", name: "Helena Furtado Pacheco", initials: "HF", color: "#F5A15C", online: false, kind: "direct" },
    days: [
      d(30, [
        ["15:20", "other", "Davi, pode me passar o status do card de integração com a Fibramap?"],
        ["15:31", "me", "Está em revisão, deve sair até o fim da semana."],
      ]),
      d(21, [
        ["09:05", "other", "Bom dia! A diretoria pediu um resumo das entregas do mês."],
        ["09:20", "me", "Monto um resumo e te envio até amanhã.", { fav: true }],
      ]),
      d(20, [
        ["10:40", "me", "Resumo enviado por e-mail, qualquer coisa me chama."],
        ["11:02", "other", "Recebido, ficou muito claro. Obrigada!"],
      ]),
      d(9, [
        ["16:30", "other", "Reunião de planejamento movida para sexta às 10h."],
        ["16:34", "me", "Ok, anotado."],
      ]),
      d(3, [
        ["08:45", "other", "Lembrete: enviar o relatório de horas até hoje."],
        ["08:50", "me", "Enviado ontem à noite, confere por favor."],
        ["09:10", "other", "Confirmado. Tudo certo!"],
      ]),
    ],
  },
  {
    contact: { id: "joao-paulo", name: "Caio Mendonça Reis", initials: "CR", color: "#5BA58C", online: true, kind: "direct" },
    days: [
      d(18, [
        ["12:10", "other", "E aí, Davi! Vai no almoço da equipe sexta?"],
        ["12:15", "me", "Vou sim! Já combinaram o lugar?"],
        ["12:18", "other", "Churrascaria perto do escritório, 12h30."],
      ]),
      d(10, [
        ["17:45", "other", "Viu o novo componente de modal no design system? Ficou bem enxuto."],
        ["17:50", "me", "Vi! Já estou usando no modal de nova conversa."],
      ]),
      d(6, [
        ["10:15", "other", "Consegue me ajudar com os testes do Playwright? Estão instáveis aqui."],
        ["10:30", "me", "Consigo sim, provavelmente é timing de animação. Me chama na call."],
      ]),
      d(1, [
        ["15:05", "other", "Era isso mesmo! Troquei por espera explícita e passou. Valeu! 🚀"],
        ["15:10", "me", "Boa! 😄"],
      ]),
    ],
  },

  // ───────────── Canais (públicos) ─────────────
  {
    contact: { id: "grupo-voalle", name: "Comunicados Gerais", initials: "C", color: "#13283C", kind: "channel", unread: true, unreadCount: 3, mention: true },
    days: [
      d(29, [
        ["09:00", "other", "Bem-vindos ao canal oficial de comunicados da empresa! 🎉", { sender: "Renata", pin: true }],
        ["09:05", "other", "Aqui divulgamos avisos gerais, mudanças de calendário e novidades dos produtos.", "Renata"],
      ]),
      d(21, [
        ["11:30", "other", "Atenção: o recesso de fim de ano será de 24/12 a 02/01.", { sender: "Renata", fav: true }],
        ["11:42", "other", "O plantão do suporte segue escala própria, que será divulgada em breve.", "Renata"],
        ["12:10", "other", "Obrigado pelo aviso!", "Sérgio"],
      ]),
      d(14, [
        ["08:40", "other", "Pesquisa de clima aberta até sexta. Leva menos de 5 minutos!", "Renata"],
        ["09:15", "me", "Respondida ✅"],
      ]),
      d(7, [
        ["16:00", "other", "Nova versão do portal do cliente entra no ar na terça, às 22h.", "Sérgio"],
        ["16:20", "other", "Alguém sabe se haverá indisponibilidade?", "Yasmin"],
        ["16:25", "other", "Janela de, no máximo, 15 minutos.", "Sérgio"],
      ]),
      d(1, [
        ["14:10", "other", "Alguém sabe se isso afeta o deploy da tarde?", "Sérgio"],
        ["14:18", "me", "Acredito que não, o deploy está marcado para as 15h."],
      ]),
      d(0, [
        ["09:35", "other", "🚨⏳ COMUNICADO DE EMERGÊNCIA: o ambiente de homologação ficará indisponível das 12h às 13h.", "Renata"],
        ["10:00", "other", "@Davi Nascimento confirme, por favor, se o seu deploy da tarde será afetado.", { sender: "Renata", mention: true }],
        ["10:30", "other", "Confirmado, sem impacto no deploy.", "Renata"],
      ]),
    ],
  },
  {
    contact: { id: "hackthon", name: "# Maratona", initials: "Ma", color: "#E3EEF1", textColor: "#4A4A4A", kind: "channel" },
    days: [
      d(27, [
        ["10:00", "other", "Pessoal, a Maratona deste ano acontece em dezembro! Vamos formar os times.", { sender: "Yasmin", pin: true }],
        ["10:12", "other", "Quem quiser propor tema, posta aqui no canal.", "Yasmin"],
      ]),
      d(20, [
        ["15:30", "other", "Proposta de tema: automação de atendimento com IA.", "Vanessa"],
        ["15:45", "me", "Gostei! Combina com o que estamos fazendo no chat."],
        ["16:00", "other", "Sugiro também: dashboard de métricas em tempo real.", "Wagner"],
      ]),
      d(13, [
        ["09:20", "other", "Regras publicadas na wiki. Times de até 5 pessoas.", "Yasmin"],
        ["09:40", "other", "Já tem gente de fora de tecnologia querendo participar!", "Ícaro"],
      ]),
      d(6, [
        ["17:10", "other", "Inscrições fecham sexta-feira. Quem ainda não montou o time, fala por aqui.", "Yasmin"],
        ["17:30", "me", "Já tenho um time, só falta definir o tema.", { fav: true }],
      ]),
      d(2, [
        ["10:15", "other", "Cronograma: abertura às 9h, entrega às 17h do dia seguinte.", "Yasmin"],
        ["10:22", "other", "Vai ter pizza! 🍕", "Wagner"],
      ]),
    ],
  },
  {
    contact: { id: "releases", name: "# Releases", initials: "Re", color: "#4F7DB3", kind: "channel" },
    days: [
      d(25, [
        ["18:00", "other", "v4.12.0 publicada: nova listagem de protocolos e correções de acessibilidade.", { sender: "Wagner", pin: true }],
        ["18:05", "other", "Notas completas na wiki.", "Wagner"],
      ]),
      d(18, [
        ["17:40", "other", "v4.12.1 (hotfix): corrige o filtro por setor em relatórios.", "Wagner"],
        ["17:55", "me", "Validado em produção ✅"],
      ]),
      d(11, [
        ["18:20", "other", "v4.13.0 publicada: paginação na lista de usuários.", { sender: "Vanessa", fav: true }],
        ["18:30", "other", "Obrigada ao Leandro e ao Davi pelo pareamento!", "Vanessa"],
      ]),
      d(4, [
        ["19:00", "other", "v4.13.1 publicada: melhoria de desempenho no carregamento do chat.", "Wagner"],
      ]),
      d(1, [
        ["18:10", "other", "Release candidate da v4.14 disponível em homologação. Testem, por favor!", "Wagner"],
        ["18:40", "me", "Testando amanhã cedo."],
      ]),
    ],
  },
  {
    contact: { id: "suporte-n2", name: "# Suporte N2", initials: "SN", color: "#C2573F", kind: "channel", unread: true, unreadCount: 5 },
    days: [
      d(24, [
        ["08:30", "other", "Canal para escalonamentos do suporte nível 2. Descreva sempre o protocolo.", { sender: "Sérgio", pin: true }],
      ]),
      d(17, [
        ["14:00", "other", "Protocolo 2025120701: cliente Prado com falha de conexão recorrente.", "Tatiane Cordeiro"],
        ["14:20", "other", "Verifiquei a OLT, a porta estava com atenuação alta. Técnico acionado.", "Leandro"],
        ["14:25", "me", "Acompanho o retorno do técnico."],
      ]),
      d(9, [
        ["10:10", "other", "Protocolo 2025120705: lentidão na navegação em um bairro inteiro.", "Tatiane Cordeiro"],
        ["10:45", "other", "Era saturação no link de uplink. Já ampliado.", "Leandro"],
      ]),
      d(3, [
        ["16:05", "other", "Protocolo 2025120706: pedido de cancelamento com retenção em andamento.", "Sérgio"],
      ]),
      d(0, [
        ["08:20", "other", "Bom dia! Temos 3 protocolos novos aguardando análise.", "Tatiane Cordeiro"],
        ["08:40", "other", "Assumindo o 2025120704.", "Leandro"],
        ["09:10", "other", "O 2025120703 precisa de segunda via de fatura, alguém consegue?", "Sérgio"],
        ["09:50", "other", "Cliente confirmou o horário da instalação.", "Tatiane Cordeiro"],
        ["10:20", "other", "Atualizando o status de todos no sistema.", "Leandro"],
      ]),
    ],
  },

  // ───────────── Grupos (privados) ─────────────
  {
    contact: { id: "dev-jornada", name: "Dev - Squad Checkout", initials: "DS", color: "#F2C265", kind: "channel" },
    days: [
      d(28, [
        ["09:30", "other", "Kickoff do Squad Checkout hoje às 14h. Pauta no quadro.", { sender: "Wagner", pin: true }],
        ["09:45", "me", "Estarei lá."],
      ]),
      d(21, [
        ["09:10", "other", "Daily: bloqueio na integração com o gateway de pagamento.", "Vanessa"],
        ["09:18", "other", "Posso ajudar depois da daily.", "Wagner"],
        ["09:20", "me", "Eu também, tenho contexto do ambiente sandbox."],
      ]),
      d(14, [
        ["11:00", "other", "Gateway integrado ✅ Próximo passo: tela de resumo do pedido.", "Vanessa"],
        ["11:12", "me", "Pego a tela de resumo.", { fav: true }],
      ]),
      d(7, [
        ["16:30", "other", "Code freeze na quinta para a entrega do checkout.", "Wagner"],
        ["16:40", "other", "Faltam apenas os testes de ponta a ponta.", "Vanessa"],
      ]),
      d(2, [
        ["15:00", "other", "Deploy do checkout marcado para as 15h.", "Wagner"],
        ["15:50", "other", "Deploy concluído sem erros. 🎉", "Wagner"],
      ]),
      d(0, [
        ["09:00", "other", "@all Bom dia! Hoje não teremos daily.", "Wagner"],
        ["09:15", "other", "Atualizem o status das tarefas no quadro até o meio-dia.", { sender: "Wagner", pin: true }],
        ["09:50", "me", "Ok, atualizo ainda esta manhã."],
        ["10:30", "other", "Também vou subir a PR do checkout hoje.", { sender: "Vanessa", pin: true }],
      ]),
    ],
  },
  {
    contact: { id: "uiux", name: "UI/UX + Ícaro", initials: "UI", color: "#F5A15C", kind: "channel" },
    days: [
      d(23, [
        ["10:00", "other", "Criei o grupo para alinharmos o design do novo chat.", { sender: "Ícaro", pin: true }],
        ["10:20", "other", "Os frames estão na página 'Chat flutuante' do Figma.", "Ícaro"],
      ]),
      d(16, [
        ["14:00", "other", "Subi a primeira versão do protótipo navegável.", "Ícaro"],
        ["14:30", "me", "Vi aqui! Ficou ótimo, principalmente a coluna de tópicos.", { fav: true }],
        ["14:45", "other", "Anotei seus comentários e vou iterar.", "Ícaro"],
      ]),
      d(9, [
        ["11:30", "other", "Versão 2 pronta, com o estado de mensagem favoritada.", "Ícaro"],
        ["11:50", "other", "Concordo, o contraste da estrela melhorou bastante.", "Helena Furtado Pacheco"],
      ]),
      d(3, [
        ["10:30", "other", "Handoff concluído. Tokens atualizados no design system.", "Ícaro"],
        ["10:42", "me", "Perfeito, vou aplicar hoje."],
      ]),
      d(0, [
        ["09:30", "other", "Valeu! Se achar algum ajuste de espaçamento, comenta direto no arquivo.", "Ícaro"],
      ]),
    ],
  },
  {
    contact: { id: "website", name: "Site Institucional", initials: "SI", color: "#7B7BE8", kind: "channel" },
    days: [
      d(27, [
        ["09:00", "other", "Grupo para centralizar pedidos de alteração no site institucional.", "Tatiane Cordeiro"],
        ["09:10", "me", "Combinado! Peçam por aqui com o máximo de detalhes."],
      ]),
      d(20, [
        ["15:00", "other", "Precisamos trocar o banner da home pela campanha de fim de ano.", "Tatiane Cordeiro"],
        ["15:15", "me", "Me manda o arquivo em 1920x600 que eu publico."],
        ["15:40", "other", "Enviado por e-mail agora.", "Tatiane Cordeiro"],
      ]),
      d(14, [
        ["10:05", "me", "Banner publicado, pode conferir."],
        ["10:20", "other", "Conferido! Ficou ótimo. ✨", "Tatiane Cordeiro"],
      ]),
      d(7, [
        ["13:30", "other", "Podemos revisar o texto da página inicial?", "Tatiane Cordeiro"],
        ["13:40", "me", "Claro, me manda o rascunho."],
      ]),
      d(0, [
        [
          "09:30",
          "other",
          "Oi pessoal! Bom dia! \n@Davi Nascimento precisamos fazer uma alteração no nome e descrição de uma integração da Fibramap no site \n \nNome atualizado — Remover o nome 'Nexo' e deixar apenas Fibramap. \n \nPara a descrição: \n \nA Fibramap é um software de mapeamento e documentação de redes FTTH para provedores de internet, onde as diferentes equipes podem consultar a infraestrutura de fibra com módulos dedicados e planejar a expansão ou manutenção da rede.",
          { sender: "Tatiane Cordeiro", mention: true, pin: true },
        ],
        ["09:34", "other", "Precisamos abrir protocolo pra ti?", "Tatiane Cordeiro"],
        [
          "09:50",
          "me",
          "Bom dia! belezaa",
          { reply: { author: "Tatiane Cordeiro", text: "Oi pessoal! Bom dia!  precisamos fazer uma alteração no nome e descrição de uma integração da Fibramap no site" } },
        ],
        ["10:30", "me", "pode abrir um protocolo", { fav: true }],
      ]),
    ],
  },
  {
    contact: { id: "squad-atendimento", name: "Squad Atendimento", initials: "SA", color: "#5BA58C", kind: "channel" },
    days: [
      d(26, [
        ["09:00", "other", "Squad formado! Primeira meta: reduzir o tempo médio de resposta em 20%.", { sender: "Sérgio", pin: true }],
        ["09:20", "other", "Vamos medir pelo painel de SLA.", "Vanessa"],
      ]),
      d(19, [
        ["14:10", "other", "Chat interno já reduziu os repasses entre setores.", "Sérgio"],
        ["14:25", "me", "Ótimo! Vou ajustar os atalhos de protocolo no compositor."],
      ]),
      d(12, [
        ["10:00", "other", "Retro da sprint: mantivemos o SLA em 94%.", "Vanessa"],
        ["10:30", "other", "Ponto de melhoria: respostas fora do horário comercial.", { sender: "Sérgio", fav: true }],
      ]),
      d(5, [
        ["16:45", "other", "Teste piloto do chat com o time de N1 começa segunda.", "Sérgio"],
        ["16:50", "me", "Deixo tudo pronto até sexta."],
      ]),
      d(1, [
        ["09:40", "other", "Feedback do piloto: o filtro de menções ajudou bastante!", "Vanessa"],
      ]),
    ],
  },
];

const BUILT = Object.fromEntries(SEEDS.map((seed) => [seed.contact.id, build(seed.contact.id, seed.days)])) as Record<string, Built>;

function previewOf(message: ChatMessage): string {
  const firstLine = message.text.split("\n")[0].trim();
  if (message.author === "me") return `Você: ${firstLine}`;
  return message.sender ? `${message.sender}: ${firstLine}` : firstLine;
}

export const CHAT_CONTACTS: ChatContact[] = SEEDS.map(({ contact }) => {
  const last = BUILT[contact.id].messages.at(-1) as ChatMessage;
  return { ...contact, preview: previewOf(last), time: listTime(last.sentAt) };
});

export const CHAT_MESSAGES: Record<string, ChatMessage[]> = Object.fromEntries(Object.entries(BUILT).map(([id, built]) => [id, built.messages]));

// Conversas fixadas no topo da lista.
export const CHAT_PINNED_CONTACT_IDS: string[] = ["fernando", "grupo-voalle", "dev-jornada"];

// Conversas favoritadas (tela Favoritos).
export const CHAT_FAVORITE_CONTACT_IDS: string[] = ["diego", "hackthon", "website"];

// Mensagens favoritadas (estrela na barra flutuante da mensagem).
export const CHAT_FAVORITE_MESSAGE_IDS: string[] = Object.values(BUILT).flatMap((built) => built.favoriteIds);

// Mensagens fixadas por conversa: "contact" é o autor da mensagem e "preview" o texto.
export const CHAT_PINNED: Record<string, ChatPinnedMessage[]> = Object.fromEntries(
  SEEDS.map(({ contact }) => {
    const { messages, pinnedIds } = BUILT[contact.id];
    const entries = pinnedIds.map((messageId): ChatPinnedMessage => {
      const message = messages.find((m) => m.id === messageId) as ChatMessage;
      const author =
        message.author === "me"
          ? { name: CHAT_USER.name, initials: CHAT_USER.initials, color: CHAT_USER.color, textColor: CHAT_USER.textColor }
          : message.sender
            ? { name: message.sender, initials: getInitials(message.sender), color: CHAT_MEMBER_COLOR, textColor: CHAT_MEMBER_TEXT_COLOR }
            : { name: contact.name, initials: contact.initials, color: contact.color, textColor: contact.textColor };
      return {
        id: `fix-${message.id}`,
        messageId: message.id,
        contact: { id: message.id, ...author, preview: message.text, time: listTime(message.sentAt), kind: "channel" },
      };
    });
    return [contact.id, entries];
  }).filter(([, entries]) => (entries as ChatPinnedMessage[]).length > 0),
);

// Perfil mockado conforme o frame "conversa + perfil" do Figma.
export const CHAT_PROFILES: Record<string, ChatProfile> = {
  fernando: {
    role: "user",
    username: "rodrigo.maia",
    bio: "https://vcall.exemplo.com.br/designLab",
    localTime: "15:11 (UTC - 3)",
    lastLogin: "13:30",
    email: "rodrigo.maia@exemplo.com.br",
    createdAt: "26 de maio de 2022",
  },
  bruna: {
    role: "user",
    username: "tatiane.cordeiro",
    bio: "Marketing e site institucional",
    localTime: "15:11 (UTC - 3)",
    lastLogin: "09:42",
    email: "tatiane.cordeiro@exemplo.com.br",
    createdAt: "14 de março de 2021",
  },
  diego: {
    role: "user",
    username: "leandro.borges",
    bio: "Back-end e integrações",
    localTime: "15:11 (UTC - 3)",
    lastLogin: "Ontem, 18:02",
    email: "leandro.borges@exemplo.com.br",
    createdAt: "02 de agosto de 2020",
  },
  angelica: {
    role: "admin",
    username: "helena.pacheco",
    bio: "Gerência de projetos",
    localTime: "15:11 (UTC - 3)",
    lastLogin: "Ontem, 17:40",
    email: "helena.pacheco@exemplo.com.br",
    createdAt: "10 de janeiro de 2019",
  },
  "joao-paulo": {
    role: "user",
    username: "caio.reis",
    bio: "Front-end e design system",
    localTime: "15:11 (UTC - 3)",
    lastLogin: "15:05",
    email: "caio.reis@exemplo.com.br",
    createdAt: "21 de setembro de 2022",
  },
};

// Detalhes dos grupos (privados) e canais (públicos): contexto, descrição e membros.
function groupOf(owner: string, others: string[], extra: { isPublic: boolean; description: string }): ChatGroupDetails {
  return {
    context: "Operação Central",
    ...extra,
    members: [
      { name: owner, role: "owner" },
      ...others.map((name) => ({ name, role: "member" as const })),
      { name: CHAT_USER.name, role: "member", you: true },
    ],
  };
}

export const CHAT_GROUPS: Record<string, ChatGroupDetails> = {
  // Canais (públicos).
  "grupo-voalle": groupOf("Renata Camargo", ["Sérgio Matos", "Wagner Lacerda", "Vanessa Tavares", "Tatiane Cordeiro", "Helena Furtado Pacheco", "Leandro Quintana Borges", "Yasmin Prado Lopes", "Ícaro Valadão", "Caio Mendonça Reis"], { isPublic: true, description: "Comunicados oficiais da empresa." }),
  hackthon: groupOf("Yasmin Prado Lopes", ["Vanessa Tavares", "Wagner Lacerda", "Sérgio Matos", "Ícaro Valadão", "Leandro Quintana Borges", "Tatiane Cordeiro", "Renata Camargo"], { isPublic: true, description: "Times, temas e cronograma da Maratona." }),
  releases: groupOf("Wagner Lacerda", ["Vanessa Tavares", "Leandro Quintana Borges", "Caio Mendonça Reis", "Ícaro Valadão", "Sérgio Matos"], { isPublic: true, description: "Notas de versão e hotfixes." }),
  "suporte-n2": groupOf("Sérgio Matos", ["Tatiane Cordeiro", "Leandro Quintana Borges", "Helena Furtado Pacheco"], { isPublic: true, description: "Escalonamentos do suporte nível 2." }),
  // Grupos (privados).
  "dev-jornada": groupOf("Wagner Lacerda", ["Vanessa Tavares", "Leandro Quintana Borges", "Caio Mendonça Reis"], { isPublic: false, description: "Time de desenvolvimento do Squad Checkout." }),
  uiux: groupOf("Ícaro Valadão", ["Helena Furtado Pacheco"], { isPublic: false, description: "Alinhamento de design do novo chat." }),
  website: groupOf("Tatiane Cordeiro", ["Helena Furtado Pacheco", "Leandro Quintana Borges", "Rodrigo Albuquerque Teles Maia", "Murilo Dantas Veloso", "Caio Mendonça Reis"], { isPublic: false, description: "Pedidos de alteração no site institucional." }),
  "squad-atendimento": groupOf("Sérgio Matos", ["Vanessa Tavares", "Tatiane Cordeiro", "Leandro Quintana Borges"], { isPublic: false, description: "Squad de melhoria do atendimento." }),
};

// ───────────── Tópicos (coluna "Tópicos") ─────────────
// Mensagens dos tópicos são curtas e recentes (hoje, 10h30 para trás).
const TOPIC_BASE = new Date().setHours(10, 30, 0, 0);
function topicThread(prefix: string, items: [ChatMessage["author"], string][]): ChatMessage[] {
  return items.map(([author, text], i) => ({ id: `${prefix}-${i}`, author, text, sentAt: TOPIC_BASE - (items.length - i) * 4 * 60_000 }));
}

function topic(id: string, name: string, preview: string, initials: string, color: string, replies: number, textColor?: string): ChatTopic {
  return { id, contact: { id, name, preview, time: "10h30", initials, color, textColor, kind: "channel" }, replies };
}

// Cada tópico pertence a uma conversa: só os da conversa aberta aparecem na coluna.
export const CHAT_TOPICS: Record<string, ChatTopic[]> = {
  fernando: [
    topic("topico-fernando-layout", "Rodrigo Albuquerque Teles Maia", "Revisão do layout da listagem", "RM", "#E9786B", 4),
    topic("topico-fernando-menu", "Davi Nascimento", "Menu da coluna da direita", "DN", "#E9786B", 2),
  ],
  "grupo-voalle": [topic("topico-grupo-homolog", "Renata", "Comunicado: homologação indisponível", "RE", "#13283C", 3)],
  "dev-jornada": [
    topic("topico-dev-deploy", "Wagner", "Deploy do checkout", "WA", "#F2C265", 8, "#4A4A4A"),
    topic("topico-dev-daily", "Vanessa", "Status das tarefas no quadro", "VT", "#8080EC", 2),
  ],
  uiux: [topic("topico-uiux-proto", "Ícaro", "Revisão do protótipo da listagem", "IC", "#F5A15C", 2)],
  hackthon: [topic("topico-hackthon-tema", "Yasmin", "Definição do tema do time", "YP", "#E3EEF1", 5, "#4A4A4A")],
  website: [topic("topico-website-texto", "Site Institucional", "Revisão do texto da página inicial", "SI", "#8080EC", 3)],
  releases: [topic("topico-releases-rc", "Wagner", "Release candidate da v4.14", "WA", "#F2C265", 4, "#4A4A4A")],
  "suporte-n2": [topic("topico-suporte-fila", "Sérgio", "Fila de protocolos da manhã", "SM", "#C2573F", 5)],
  "squad-atendimento": [topic("topico-squad-sla", "Vanessa", "Metas de SLA do trimestre", "VT", "#5BA58C", 3)],
};

const TOPIC_MESSAGES: Record<string, ChatMessage[]> = {
  "topico-website-texto": topicThread("topico-website-texto", [
    ["other", "Podemos revisar o texto da página inicial?"],
    ["me", "Claro, me manda o rascunho."],
    ["other", "Enviado por e-mail agora."],
  ]),
  "topico-hackthon-tema": topicThread("topico-hackthon-tema", [
    ["other", "Qual tema vocês preferem para a Maratona?"],
    ["me", "Eu voto em automação de atendimento."],
    ["other", "Boa! Também acho que combina com o chat."],
    ["other", "Fechamos então?"],
    ["me", "Fechado ✅"],
  ]),
  "topico-uiux-proto": topicThread("topico-uiux-proto", [
    ["other", "Subi a versão nova do protótipo."],
    ["me", "Vi aqui, ficou ótimo!"],
  ]),
  "topico-dev-deploy": topicThread("topico-dev-deploy", [
    ["other", "Deploy do checkout marcado para as 15h."],
    ["me", "Perfeito, deixo os testes rodando antes."],
    ["other", "Alguém revisa a PR até lá?"],
    ["me", "Reviso agora."],
    ["other", "Valeu!"],
    ["me", "PR aprovada ✔️"],
    ["other", "Mergeando."],
    ["other", "Deploy concluído sem erros."],
  ]),
  "topico-fernando-layout": topicThread("topico-fernando-layout", [
    ["other", "Conseguiu olhar o layout da listagem de chats?"],
    ["me", "Consegui, já está com hover e selecionado."],
    ["other", "E o badge de não lidas?"],
    ["me", "Também, igual ao Figma."],
  ]),
  "topico-fernando-menu": topicThread("topico-fernando-menu", [
    ["me", "O menu da coluna da direita já troca os painéis."],
    ["other", "Perfeito, vou testar."],
  ]),
  "topico-grupo-homolog": topicThread("topico-grupo-homolog", [
    ["other", "Homologação indisponível das 12h às 13h."],
    ["other", "Isso afeta o deploy da tarde?"],
    ["me", "Não, o deploy é às 15h."],
  ]),
  "topico-dev-daily": topicThread("topico-dev-daily", [
    ["other", "Atualizem o status das tarefas até o meio-dia."],
    ["me", "Atualizo ainda esta manhã."],
  ]),
};

// Autor das mensagens dos outros nos tópicos de grupo/canal (nome acima da mensagem). Tópicos de conversa direta ficam sem autor.
const TOPIC_SENDERS: Record<string, string> = {
  "topico-grupo-homolog": "Renata",
  "topico-dev-deploy": "Wagner",
  "topico-dev-daily": "Vanessa",
  "topico-uiux-proto": "Ícaro",
  "topico-hackthon-tema": "Yasmin",
  "topico-website-texto": "Tatiane Cordeiro",
};

export const CHAT_TOPIC_MESSAGES: Record<string, ChatMessage[]> = Object.fromEntries(
  Object.entries(TOPIC_MESSAGES).map(([id, list]) => [id, list.map((m) => (m.author === "other" && TOPIC_SENDERS[id] ? { ...m, sender: TOPIC_SENDERS[id] } : m))]),
);

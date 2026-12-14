// Novidades do site (changelog). A mais nova fica em primeiro.
// Para anunciar uma atualização: acrescente uma entrada no TOPO da lista, com um `id` novo.
// O id novo é o que faz o aviso aparecer de novo para quem já tinha visto o anterior, e o ponto acender no sino.
//   id       único e permanente (vira a âncora /novidades.html#<id>); padrão: AAAA-MM-DD-assunto
//   data     AAAA-MM-DD
//   titulo   o assunto em poucas palavras (aparece no aviso, na faixa da home e na página)
//   resumo   uma frase
//   taxonomia classifica as entradas novas. Veja TaxonomiaConteudo em site-next/conteudo/taxonomia.ts.
//   mudancas cada uma com o tipo, a área (slug do guia em GUIAS ou 'site'), o texto e, se houver, o link
//            para a seção (caminho absoluto com âncora)
//   icone    opcional: ícone de src/assets/icones/ no balão do sino e na faixa da home (sem ele, o sino)
//   arte     opcional: imagem de src/assets/guias/ (ex.: 'raids/arte.jpg') no topo da página e na faixa da home
//            (sem ela, a arte do Endgame); foco = object-position da arte
// O aviso só aparece nos AVISO_DIAS dias seguintes à data: quem chega depois disso vê a faixa da home e o sino,
// mas não recebe o aviso de uma novidade velha.
import { problemasTaxonomia, type TaxonomiaConteudo } from '../../site-next/conteudo/taxonomia.ts';

export type TipoMudanca = 'novo' | 'atualizado' | 'corrigido';
export interface Mudanca { tipo: TipoMudanca; area: string; texto: string; href?: string }
export interface Novidade {
  id: string;
  data: string;
  titulo: string;
  resumo: string;
  // Entradas antigas podem anteceder a classificação do conteúdo.
  taxonomia?: TaxonomiaConteudo & { tipo: 'novidade' };
  icone?: string;
  arte?: string;
  foco?: string;
  mudancas: Mudanca[];
}

export const AVISO_DIAS = 30;

export const NOVIDADES: Novidade[] = [
  {
    id: '2026-12-14-acessibilidade-navegacao',
    data: '2026-12-14',
    titulo: 'Acessibilidade e navegação melhoradas!',
    resumo: 'Corrigimos o foco do teclado no Sorteio e os nomes de links para quem navega por voz. O botão Guias agora abre o catálogo.',
    taxonomia: { jogo: null, categoria: 'site', tipo: 'novidade', nivel: null, revisadoEm: '2026-12-14' },
    mudancas: [
      { tipo: 'corrigido', area: 'site', texto: 'Ao pular para o conteúdo no Sorteio ou em Ganhadores, o primeiro link fica visível abaixo da barra.', href: '/sorteio.html#conteudo' },
      { tipo: 'corrigido', area: 'raids', texto: 'Os links de vídeo “CM” agora incluem o rótulo nos nomes usados pelos comandos de voz.', href: '/guias/raids.html#cm-keep-construct' },
      { tipo: 'corrigido', area: 'site', texto: 'Os nomes acessíveis das ações do visor da Galeria incluem “Ver no guia” e “Baixar PNG”.', href: '/galeria.html#galeria-endgame' },
      { tipo: 'atualizado', area: 'site', texto: 'O botão “Guias” da barra do topo abre o catálogo com busca e filtros.', href: '/guias.html' },
    ],
  },
  {
    id: '2026-12-14-divine-prisma',
    data: '2026-12-14',
    titulo: 'Divine Prisma ganhou a cor Pérola!',
    resumo: 'Pérola chegou às sete edições do Divine Prisma. O guia mostra como atualizar os cursores sem desinstalar a versão anterior.',
    taxonomia: { jogo: 'gw2', categoria: 'recursos', tipo: 'novidade', nivel: null, revisadoEm: '2026-12-14' },
    arte: 'cursores/capa.jpg',
    mudancas: [
      { tipo: 'novo', area: 'cursores', texto: 'Compare as oito cores da edição Clássico e veja a diferença entre Prata e Pérola.', href: '/guias/cursores.html#as-7-cores' },
      { tipo: 'atualizado', area: 'cursores', texto: 'Veja como atualizar o pacote, voltar aos cursores do jogo ou recuperar sua configuração anterior.', href: '/guias/cursores.html#trocar-ou-desinstalar' },
    ],
  },
  {
    id: '2026-12-14-recursos-uteis',
    data: '2026-12-14',
    titulo: 'Guia de Recursos Úteis atualizado!',
    resumo: 'O guia explica como começar a usar cada ferramenta e quando você precisa de uma API Key.',
    taxonomia: { jogo: 'gw2', categoria: 'recursos', tipo: 'novidade', nivel: null, revisadoEm: '2026-12-14' },
    arte: 'recursos-uteis/arte.jpg',
    mudancas: [
      { tipo: 'novo', area: 'recursos-uteis', texto: 'O atalho Wiki Event Timers mostra como consultar os horários dos eventos pelo chat do jogo.', href: '/guias/recursos-uteis.html#conta-e-referencia' },
      { tipo: 'corrigido', area: 'recursos-uteis', texto: 'Os títulos dos capítulos ficaram mais próximos da linha divisória e ganharam espaço antes dos cards.', href: '/guias/recursos-uteis.html#secao-1' },
      { tipo: 'corrigido', area: 'recursos-uteis', texto: 'O sumário destaca o recurso que você abriu, inclusive quando dois cards estão na mesma linha.', href: '/guias/recursos-uteis.html#gw2-wiki' },
      { tipo: 'atualizado', area: 'recursos-uteis', texto: 'O guia explica como escolher as permissões de uma API Key e retirar o acesso aos dados da sua conta.', href: '/guias/recursos-uteis.html#recomendados' },
      { tipo: 'atualizado', area: 'recursos-uteis', texto: 'A seção de Raids e Fractals explica como ler um relatório de combate e quando é preciso instalar um programa.', href: '/guias/recursos-uteis.html#secao-3' },
    ],
  },
  {
    id: '2026-12-14-dungeons',
    data: '2026-12-14',
    titulo: 'Guia de Dungeons atualizado!',
    resumo: 'O guia explica como encontrar um grupo e o que fazer em cada caminho das 8 Dungeons de Tyria.',
    taxonomia: { jogo: 'gw2', categoria: 'dungeons', tipo: 'novidade', nivel: null, revisadoEm: '2026-12-14' },
    arte: 'dungeons/artes/ascalonian-catacombs.jpg',
    mudancas: [
      { tipo: 'atualizado', area: 'dungeons', texto: 'A introdução mostra como anunciar a primeira partida no LFG e quem precisa concluir Story para abrir Explorable.', href: '/guias/dungeons.html#introducao-as-dungeons' },
      { tipo: 'corrigido', area: 'dungeons', texto: 'A seção de recompensas separa o que você ganha em Story e em Explorable e explica quando o bônus diário volta.', href: '/guias/dungeons.html#recompensas' },
      { tipo: 'novo', area: 'dungeons', texto: 'As fichas das 8 Dungeons agora têm instruções de combate e recompensas por rota, além dos vídeos.', href: '/guias/dungeons.html#secao-2' },
    ],
  },
  {
    id: '2026-12-14-endgame',
    data: '2026-12-14',
    titulo: 'Guia de Endgame atualizado!',
    resumo: 'O guia explica como entrar no Quickplay, encontrar um squad de treino e começar sua primeira Fractal.',
    taxonomia: { jogo: 'gw2', categoria: 'endgame', tipo: 'novidade', nivel: null, revisadoEm: '2026-12-14' },
    mudancas: [
      { tipo: 'atualizado', area: 'endgame', texto: 'A introdução apresenta três caminhos para começar a jogar em grupo.', href: '/guias/endgame.html#introducao' },
      { tipo: 'atualizado', area: 'endgame', texto: 'O guia explica o que você precisa para começar e como se apresentar ao grupo na primeira partida.', href: '/guias/endgame.html#primeiros-passos' },
      { tipo: 'corrigido', area: 'endgame', texto: 'O treino no Golem mostra como calcular uma meta opcional de DPS.', href: '/guias/endgame.html#contabilizacao-de-dano' },
      { tipo: 'atualizado', area: 'endgame', texto: 'O passo a passo do Golem mostra os nomes dos efeitos Poisoned e Chilled ao lado das opções Poison e Chill do menu.', href: '/guias/endgame.html#configuracoes-do-golem-golem-spawner' },
      { tipo: 'atualizado', area: 'endgame', texto: 'A instalação do ArcDPS explica as opções com e sem o Nexus.', href: '/guias/endgame.html#download-e-instalacao' },
      { tipo: 'atualizado', area: 'endgame', texto: 'Os exemplos do LFG mostram como identificar a função e a experiência que o grupo pede.', href: '/guias/endgame.html#looking-for-group-lfg' },
    ],
  },
  {
    id: '2026-12-14-miniaturas-fractals',
    data: '2026-12-14',
    titulo: 'Guia de Fractals atualizado!',
    resumo: 'O guia explica como entrar nas Fractals, o que o Quickplay recompensa e de onde vêm os bônus das poções e das melhorias de conta.',
    taxonomia: { jogo: 'gw2', categoria: 'fractals', tipo: 'novidade', nivel: null, revisadoEm: '2026-12-14' },
    arte: 'fractals/artes/fractals-of-the-mists.jpg',
    mudancas: [
      { tipo: 'corrigido', area: 'fractals', texto: 'A capa do guia mostra a data completa da última atualização.', href: '/guias/fractals.html' },
      { tipo: 'corrigido', area: 'fractals', texto: 'A entrada pelo portal e os requisitos de Follows Advice estão no primeiro capítulo.', href: '/guias/fractals.html#introducao-as-fractals' },
      { tipo: 'novo', area: 'fractals', texto: 'O guia explica como jogar Fractals pelo Quickplay sem montar uma party e como ganhar Fractalline Dust.', href: '/guias/fractals.html#fractal-quickplay-beta' },
      { tipo: 'corrigido', area: 'fractals', texto: 'O guia indica em que escala aparece o Fractal Avenger.', href: '/guias/fractals.html#tiers-e-escalas' },
      { tipo: 'corrigido', area: 'fractals', texto: 'As recompensas explicam os requisitos das Recommended e como a Agony Resistance afeta os atributos que as Mist Potions dão.', href: '/guias/fractals.html#recompensas' },
      { tipo: 'corrigido', area: 'fractals', texto: 'A seção de títulos explica de onde vêm os bônus permanentes e o requisito de nível para comprar as melhorias de conta.', href: '/guias/fractals.html#conquistas-e-titulos' },
      { tipo: 'atualizado', area: 'fractals', texto: 'Ajustamos o enquadramento de cada wallpaper para deixar os detalhes da cena visíveis no computador e no celular.', href: '/guias/fractals.html#aetherblade' },
    ],
  },
  {
    id: '2026-12-13-favoritos-fractals',
    data: '2026-12-13',
    titulo: 'Guia de Fractals renovado!',
    resumo: 'Confira as escalas, abra o vídeo e veja o que muda no Challenge Mode de cada encontro.',
    mudancas: [
      { tipo: 'atualizado', area: 'fractals', texto: 'As explicações das sete fichas de Challenge Mode estão organizadas por assunto, como nas fichas de Raids.', href: '/guias/fractals.html#cm-kinfall' },
      { tipo: 'atualizado', area: 'raids', texto: 'As miniaturas do guia de Raids mostram melhor os personagens dos wallpapers.', href: '/guias/raids.html#spirit-vale' },
      { tipo: 'atualizado', area: 'raids', texto: 'As fichas de Keep Construct e Harvest Temple explicam como evitar a fusão das projeções e o que acontece com os boons a cada pulso do Void.', href: '/guias/raids.html#cm-keep-construct' },
      { tipo: 'atualizado', area: 'raids', texto: 'As fichas de Raids agora mostram a vida do boss no Normal e no Challenge Mode na mesma coluna, como em Fractals.', href: '/guias/raids.html#cm-samarog' },
      { tipo: 'atualizado', area: 'raids', texto: 'O guia explica como os orbes e os Magnetite Shards afetam a recompensa semanal do Vigil Emissary Chest.', href: '/guias/raids.html#baus-especiais' },
      { tipo: 'atualizado', area: 'raids', texto: 'O guia de Raids explica como escolher o encontro, calcular os Legendary Insights da semana e consultar o que muda no Challenge Mode.', href: '/guias/raids.html#introducao-as-raids' },
      { tipo: 'atualizado', area: 'site', texto: 'No celular, abra o sumário de qualquer guia e toque na seta de um capítulo para ver os tópicos.', href: '/guias/raids.html#sumario-guia' },
      { tipo: 'novo', area: 'site', texto: 'Em “Explorar guias”, busque no catálogo, combine filtros e compartilhe o endereço com a seleção.', href: '/guias.html' },
      { tipo: 'atualizado', area: 'site', texto: 'A novidade em destaque na página inicial ganhou arte e a chamada “Ver o que mudou”.', href: '/#novidade-destaque' },
      { tipo: 'atualizado', area: 'site', texto: 'Na página inicial, “Ir para a lista” abre o catálogo de guias.', href: '/#mais-guias' },
      { tipo: 'atualizado', area: 'site', texto: 'O botão “Filtros” reúne as opções do catálogo no celular e no computador. Na busca, os guias com o termo no título aparecem primeiro.', href: '/guias.html#resultados-catalogo' },
      { tipo: 'corrigido', area: 'site', texto: 'No tablet, as artes de Recursos Úteis e Divine Prisma aparecem acima dos textos dos cards.', href: '/#lista-guias' },
      { tipo: 'corrigido', area: 'site', texto: 'Os atalhos do topo e os links do rodapé ganharam mais espaço para tocar em telas sensíveis ao toque.', href: '/#conteudo' },
      { tipo: 'atualizado', area: 'site', texto: 'A abertura da página inicial ganhou a arte de Endgame, e o acesso à lista de guias fica junto ao catálogo.', href: '/#carrossel-trilho' },
      { tipo: 'atualizado', area: 'site', texto: 'A página inicial ganhou uma nova capa e reúne todos os guias sem filtros. A busca continua no topo.', href: '/#carrossel-trilho' },
      { tipo: 'atualizado', area: 'fractals', texto: 'Copie o link de uma Fractal pelo ícone na imagem ou abra ‘O que muda’ para copiar o link da ficha de Challenge Mode.', href: '/guias/fractals.html#cm-kinfall' },
      { tipo: 'atualizado', area: 'fractals', texto: 'Digite o número de uma escala na busca do topo. Use ‘CM’ antes do número para ir direto à ficha, quando houver.', href: '/guias/fractals.html#tiers-e-escalas' },
      { tipo: 'atualizado', area: 'fractals', texto: 'No celular, toque em ‘Neste guia’ na barra do topo para abrir o sumário e acessar suas Fractals favoritas.', href: '/guias/fractals.html#sumario-guia' },
      { tipo: 'atualizado', area: 'fractals', texto: 'A capa reúne jogo, autores e data na mesma linha no computador. O guia ganhou sumário por capítulo e destaque para a Agony Resistance na tabela de escalas.', href: '/guias/fractals.html#tiers-e-escalas' },
      { tipo: 'corrigido', area: 'fractals', texto: 'Toque na estrela de uma Fractal para abrir a lista de Favoritos. A lista some quando você remove o último item.', href: '/guias/fractals.html#secao-3' },
      { tipo: 'corrigido', area: 'fractals', texto: 'Corrigimos o preço do passe da Gem Store e explicamos quais Recommended exigem Follows Advice. Os capítulos agora têm menos espaço antes da primeira seção.', href: '/guias/fractals.html#introducao-as-fractals' },
      { tipo: 'atualizado', area: 'fractals', texto: 'O link de créditos dos vídeos fica no fim do sumário de Fractals.', href: '/guias/fractals.html#sumario-guia' },
      { tipo: 'atualizado', area: 'fractals', texto: 'Cada capítulo de Fractals vai do título direto à primeira seção.', href: '/guias/fractals.html#secao-1' },
      { tipo: 'atualizado', area: 'fractals', texto: 'A tabela de escalas cabe na tela do celular e os cards estão mais baixos. O sumário mostra todas as seções no computador e recolhe as subseções por capítulo no celular.', href: '/guias/fractals.html#sumario-guia' },
      { tipo: 'corrigido', area: 'fractals', texto: 'Depois da Wiki, o vídeo de CM e “O que muda” aparecem em dourado, sem moldura. No computador, a escala e a vida do boss, quando confirmada, ficam centralizadas na coluna à esquerda das mecânicas.', href: '/guias/fractals.html#cm-lonely-tower' },
      { tipo: 'atualizado', area: 'fractals', texto: 'A arte de cada Fractal aparece por trás do nome e das escalas. A escala de Challenge Mode aparece em dourado com a sigla CM, sem repetir o número ao lado do nome.', href: '/guias/fractals.html#shattered-observatory' },
    ],
  },
  {
    id: '2026-12-12-guias-online',
    data: '2026-12-12',
    titulo: 'Página inicial de cara nova!',
    resumo: 'A página inicial ganhou o visual do sorteio e uma busca que leva direto à seção do guia. Os guias seguem no site, com texto, vídeos e atualizações.',
    mudancas: [
      { tipo: 'atualizado', area: 'recursos-uteis', texto: 'Recursos Úteis ganhou o novo visual, com sites e ferramentas organizados por categoria.', href: '/guias/recursos-uteis.html#recomendados' },
      { tipo: 'atualizado', area: 'cursores', texto: 'A busca leva direto às prévias de Divine Prisma e às instruções de instalação no Nexus.', href: '/guias/cursores.html#secao-4' },
      { tipo: 'atualizado', area: 'dungeons', texto: 'O guia de Dungeons ganhou o novo visual, com mapas e vídeos de cada path.', href: '/guias/dungeons.html#secao-2' },
      { tipo: 'atualizado', area: 'endgame', texto: 'O guia de Endgame ganhou o novo visual. Abra o sumário para encontrar Boons, builds e ArcDPS.', href: '/guias/endgame.html#sumario-guia' },
      { tipo: 'atualizado', area: 'site', texto: 'Os cards mostram se o conteúdo é guia ou ferramenta, e a trilha Comece por aqui mostra o nível de cada guia.', href: '/#comece' },
      { tipo: 'atualizado', area: 'cursores', texto: 'A capa do Divine Prisma mostra os sete cursores também na página inicial pelo celular.', href: '/#slide-cursores' },
      { tipo: 'corrigido', area: 'site', texto: 'A abertura da página inicial mantém Guild Wars 2 na mesma linha, inclusive em telas estreitas.', href: '/#carrossel-trilho' },
      { tipo: 'atualizado', area: 'site', texto: 'Os endereços antigos de download dos guias foram desativados. Abra os seis guias pela página inicial ou use os links diretos de sempre.', href: '/#comece' },
      { tipo: 'atualizado', area: 'site', texto: 'Busque um boss, uma wing ou uma seção pelo campo no topo. No celular, toque na lupa. No teclado, use /, Ctrl+K ou ⌘K. O painel de resultados acompanha a largura do campo.', href: '/#conteudo' },
      { tipo: 'atualizado', area: 'site', texto: 'Se um link antigo cair na página de erro, use a busca para encontrar o guia.', href: '/404.html' },
      { tipo: 'atualizado', area: 'site', texto: 'Novidades ganhou o visual do sorteio. O aviso lembra quando você já viu a atualização, inclusive ao passar de um guia para a Galeria.', href: '/novidades.html' },
      { tipo: 'atualizado', area: 'site', texto: 'A Galeria também ganhou o novo visual. Abra uma arte em tela cheia, use as setas para trocar e baixe o PNG de 3200 px.', href: '/galeria.html' },
      { tipo: 'atualizado', area: 'site', texto: 'Créditos e licenças agora reúne as licenças das quatro fontes usadas no site.', href: '/creditos.html#fontes' },
      { tipo: 'atualizado', area: 'fractals', texto: 'O guia de Fractals ganhou um texto novo sobre progressão, Agony e recompensas. A busca encontra trechos das explicações e das fichas de Challenge Mode.', href: '/guias/fractals.html#secao-1' },
      { tipo: 'atualizado', area: 'fractals', texto: 'O guia de Fractals ganhou um novo visual. Veja os vídeos e o que muda no Challenge Mode de cada encontro. Toque em Salvar para encontrar suas Fractals nos Favoritos.', href: '/guias/fractals.html#secao-3' },
      { tipo: 'atualizado', area: 'fractals', texto: 'No computador, o sumário de Fractals acompanha a leitura e destaca onde você está.', href: '/guias/fractals.html#sumario-guia' },
      { tipo: 'atualizado', area: 'fractals', texto: 'Veja as escalas ao lado do nome da Fractal e toque na estrela no canto da imagem para salvar. A lista de Favoritos mostra quantas Fractals você salvou.', href: '/guias/fractals.html#secao-3' },
      { tipo: 'corrigido', area: 'fractals', texto: 'Confira o requisito para ativar o Challenge Mode de cada Fractal, incluindo os achievements do modo normal em Kinfall.', href: '/guias/fractals.html#challenge-mode-cm' },
      { tipo: 'atualizado', area: 'raids', texto: 'O guia de Raids ganhou o visual de Fractals. Abra o sumário para ir direto a uma wing ou a um grupo de Raid Encounters.', href: '/guias/raids.html#sumario-guia' },
      { tipo: 'atualizado', area: 'raids', texto: 'Nos cards das wings, o vídeo de CM fica ao lado de “O que muda”, que abre a ficha do boss.', href: '/guias/raids.html#secao-2' },
      { tipo: 'corrigido', area: 'site', texto: 'Os cards mostram o mês e o ano da revisão e têm uma seta para abrir o guia.', href: '/#mais-guias' },
    ],
  },
  {
    id: '2026-11-28-arcdps-nexus',
    data: '2026-11-28',
    titulo: 'ArcDPS pelo Nexus no guia!',
    resumo: 'Demos uma renovada no guia do ArcDPS. Agora você instala pelo Nexus, que mantém o addon atualizado, e a configuração do Zyanore ficou mais fácil de mudar de lugar.',
    mudancas: [
      { tipo: 'atualizado', area: 'endgame', texto: 'O ArcDPS agora se instala pelo Nexus, com o passo a passo para passar o que você já tem sem perder as janelas.', href: '/guias/endgame.html#download-e-instalacao' },
      { tipo: 'novo', area: 'endgame', texto: 'Explicamos o chainload, o jeito de deixar o ArcDPS fora da Library do Nexus.', href: '/guias/endgame.html#chainload' },
      { tipo: 'atualizado', area: 'endgame', texto: 'Na configuração do Zyanore, o bloco de DPS agora muda de lugar inteiro: é só arrastar a coluna de ícones. CC e DmgIn ficam soltos.', href: '/guias/endgame.html#mover-as-janelas' },
    ],
  },
  {
    id: '2026-11-24-sorteio-novo',
    data: '2026-11-24',
    titulo: 'Sorteio de cara nova!',
    resumo: 'Demos uma renovada no sorteio. Ele ganhou o visual escuro com o dourado da guilda e ficou bem mais fácil de usar no celular.',
    icone: 'essence-chest',
    arte: 'raids/arte.jpg',
    mudancas: [
      { tipo: 'atualizado', area: 'site', texto: 'Na página do sorteio, você já vê os que estão abertos agora. Escolha um e entre com o seu ID do Guild Wars 2.', href: '/sorteio.html' },
      { tipo: 'atualizado', area: 'site', texto: 'Refizemos o painel do sorteio. Nos 10 segundos finais o relógio fica laranja, e quem ganha confirma o prêmio em 1 minuto ali mesmo.', href: '/sorteio.html' },
      { tipo: 'atualizado', area: 'site', texto: 'Para quem organiza pelo celular, deixamos os botões de sortear e de copiar o link sempre à mão e criamos um convite pronto para colar no Discord.', href: '/sorteio.html' },
      { tipo: 'novo', area: 'site', texto: 'Agora dá para sortear até 10.000 unidades de um item. Você digita a quantidade e o formulário já mostra a conta em stacks.', href: '/sorteio.html' },
      { tipo: 'atualizado', area: 'site', texto: 'Quer conferir um resultado? Na página Ganhadores, cole o código em "Conferir pelo código" e veja a prova.', href: '/sorteio/ganhadores.html' },
      { tipo: 'atualizado', area: 'site', texto: 'Os códigos dos sorteios antigos continuam valendo. O mesmo código dá o mesmo resultado de antes.', href: '/sorteio/ganhadores.html' },
    ],
  },
  {
    id: '2026-11-20-sorteio',
    data: '2026-11-20',
    titulo: 'Sorteio da guilda no site!',
    resumo: 'Agora dá para sortear prêmios ao vivo com a galera, aqui no site. Você abre o sorteio, a guilda se inscreve com a conta do Guild Wars 2 e a roleta gira na tela de todo mundo.',
    icone: 'essence-chest',
    arte: 'dungeons/arte.jpg',
    mudancas: [
      { tipo: 'novo', area: 'site', texto: 'Sorteio ao vivo: você abre um sorteio com o prêmio, manda o link no Discord e cada um se inscreve com a conta do Guild Wars 2. Na hora de sortear, a roleta gira para todo mundo ver.', href: '/sorteio.html' },
      { tipo: 'novo', area: 'site', texto: 'Você pode pedir que o prêmio seja aceito em 1 minuto. Quem ganha clica em "Aceitar o prêmio". Se o tempo acabar, você sorteia outra pessoa no lugar.' },
      { tipo: 'novo', area: 'site', texto: 'Criamos a página Ganhadores, com os últimos sorteios ao vivo e quem levou cada prêmio. Para conferir um deles, cole o código em "Conferir pelo código".', href: '/sorteio/ganhadores.html' },
      { tipo: 'novo', area: 'site', texto: 'Também dá para sortear na hora, sem inscrição: uma lista de contas, números ou squads. Na aba Extras tem dados, cara ou coroa e um sorteio do que jogar.', href: '/sorteio.html' },
      { tipo: 'novo', area: 'site', texto: 'Todo resultado tem um código. Nas abas Lista de contas, Números e Squads, cole o código em "Conferir um sorteio antigo" para ver o mesmo resultado de novo.' },
      { tipo: 'corrigido', area: 'site', texto: 'Corrigimos os avisos de erro do sorteio, que agora chegam a quem usa leitor de tela. No tema claro, as cores dos prêmios também ficaram mais fáceis de ler.' },
    ],
  },
  {
    id: '2026-11-19-galeria-e-barra',
    data: '2026-11-19',
    titulo: 'Galeria de wallpapers e novo visual!',
    resumo: 'Agora você pode usar as artes dos guias como wallpapers. Também demos uma renovada no menu e na navegação do site, deixando o visual mais organizado e padronizado em todas as páginas.',
    arte: 'raids/artes/icebrood-saga.jpg',
    foco: '50% 40%',
    mudancas: [
      { tipo: 'novo', area: 'site', texto: 'A Galeria reúne as 55 artes dos guias. Abra a que você quiser em tela cheia e baixe em alta resolução, 3200 px, para usar como wallpaper.', href: '/galeria.html' },
      { tipo: 'atualizado', area: 'site', texto: 'Demos uma renovada no menu: agora ele é o mesmo em todas as páginas, e o botão "Guias" mostra os 6 guias de uma vez.' },
      { tipo: 'atualizado', area: 'site', texto: 'Reescrevemos os textos dos guias para soarem como a gente fala no Discord, mais diretos e sem cara de manual. Os fatos continuam os mesmos.' },
      { tipo: 'atualizado', area: 'site', texto: 'No celular, o botão de menu (☰) abre uma gaveta com os guias e o resto do site.' },
      { tipo: 'atualizado', area: 'site', texto: 'Os guias ficam no site, com os textos, os vídeos e as atualizações no mesmo endereço.' },
      { tipo: 'novo', area: 'raids', texto: 'Artes novas no guia de Raids: Icebrood Saga, End of Dragons (Soo-Won) e Visions of Eternity.', href: '/guias/raids.html#icebrood-saga' },
    ],
  },
  {
    id: '2026-11-19-artes-e-sumario',
    data: '2026-11-19',
    titulo: 'Artes novas e sumário corrigido!',
    resumo: 'Os guias ganharam ilustrações novas e prints do jogo. O sumário agora leva à seção certa, e o Endgame tem a configuração do Zyanore para o ArcDPS, pronta para baixar.',
    icone: 'challenge-mode',
    arte: 'endgame/arte.webp',
    foco: '50% 35%',
    mudancas: [
      { tipo: 'corrigido', area: 'site', texto: 'Ao clicar num item do sumário "Neste guia", a página às vezes parava longe da seção, acima ou abaixo dela. Agora para no título certo, no computador e no celular.' },
      { tipo: 'novo', area: 'site', texto: 'Ilustrações novas em estilo pôster no topo dos guias e nos cards de Raids, Fractals e Dungeons, feitas a partir de artes e capturas do jogo.' },
      { tipo: 'novo', area: 'endgame', texto: 'A configuração do Zyanore para o ArcDPS já pode ser baixada, com o passo a passo para usá-la inteira ou só o visual.', href: '/guias/endgame.html#arcdps' },
      { tipo: 'atualizado', area: 'endgame', texto: 'A Defiance Bar ganhou um print de cada estado (travada, ativa e quebrada), tirado no Golem de treino.', href: '/guias/endgame.html#defiance-bar-barra-de-cc' },
      { tipo: 'atualizado', area: 'endgame', texto: 'Prints novos do Golem de treino, das janelas do ArcDPS e do LFG na aba de Raids, além de uma arte nova na Introdução.', href: '/guias/endgame.html#golem-de-treino' },
      { tipo: 'atualizado', area: 'raids', texto: 'Os modos de dificuldade agora explicam onde se ativa cada um: o Normal Mode é o padrão, e o Challenge Mode e o Legendary Mode saem do Challenge Mote, perto do boss.', href: '/guias/raids.html#tiers-de-dificuldade' },
      { tipo: 'atualizado', area: 'raids', texto: 'Imagem do Coalescence em resolução maior.', href: '/guias/raids.html#coalescence-anel-lendario' },
      { tipo: 'atualizado', area: 'dungeons', texto: 'Print dos Achievements de Dungeons em resolução maior.', href: '/guias/dungeons.html#achievements' },
      { tipo: 'novo', area: 'recursos-uteis', texto: 'Arte nova no topo, feita a partir do guild hall Lost Precipice.' },
    ],
  },
  {
    id: '2026-11-17-challenge-modes',
    data: '2026-11-17',
    titulo: 'Resumo do CM em cada boss!',
    resumo: 'Cada boss de Raid e cada Fractal com Challenge Mode ganhou um vídeo do CM e um resumo do que muda na luta. Também reescrevemos os guias para ficarem mais claros.',
    icone: 'challenge-mode',
    arte: 'raids/arte.jpg',
    foco: '50% 30%',
    mudancas: [
      { tipo: 'novo', area: 'raids', texto: 'Em cada boss com Challenge Mode, o botão CM agora tem do lado o "O que muda". Ele abre ali mesmo uma ficha com a vida do boss, as mecânicas novas e dicas, sem sair do guia.', href: '/guias/raids.html#bastion-of-the-penitent' },
      { tipo: 'novo', area: 'raids', texto: 'Os 25 bosses que têm Challenge Mode ganharam o botão CM, que abre um vídeo só do Challenge Mode daquele boss.', href: '/guias/raids.html#secao-2' },
      { tipo: 'novo', area: 'raids', texto: 'Aviso novo sobre o Secret Lair of the Snowmen (boss Freezie): ele também conta como Raid Encounter, mas só abre durante o Wintersday.', href: '/guias/raids.html#secao-3' },
      { tipo: 'atualizado', area: 'raids', texto: 'A parte de recompensas agora avisa que o Gaeting Crystal tem limite de 150 por semana e que ativar o Challenge Mode desliga o Emboldened.', href: '/guias/raids.html#recompensas' },
      { tipo: 'novo', area: 'fractals', texto: 'As 7 Fractals com Challenge Mode também ganharam o "O que muda", com a mesma ficha.', href: '/guias/fractals.html#solitary-throne' },
      { tipo: 'novo', area: 'fractals', texto: 'Solitary Throne, Kinfall e Lonely Tower ganharam o botão CM. Agora as 7 Fractals com Challenge Mode têm vídeo do CM.', href: '/guias/fractals.html#secao-3' },
      { tipo: 'corrigido', area: 'fractals', texto: 'O Fractal Avenger, o inimigo que finaliza quem cai em downed, aparece a partir da escala 75. O guia dizia 71.', href: '/guias/fractals.html#tiers-e-escalas' },
      { tipo: 'atualizado', area: 'endgame', texto: 'O guia passou a usar o nome oficial Raid Encounters no lugar de Strikes. No LFG, eles ficam na aba de Raids, em Experienced ou Training.', href: '/guias/endgame.html#looking-for-group-lfg' },
      { tipo: 'atualizado', area: 'endgame', texto: 'Tiramos a Discretize do guia de Endgame, pois o site parou de ser atualizado. Em Recursos Úteis, a cópia antiga dela continua listada só para consulta.', href: '/guias/endgame.html#onde-encontrar-builds-prontas' },
      { tipo: 'novo', area: 'dungeons', texto: 'O Path 4 de Arah era o único caminho sem vídeo. Agora tem.', href: '/guias/dungeons.html#the-ruined-city-of-arah' },
      { tipo: 'novo', area: 'recursos-uteis', texto: 'Link novo: os guias em texto da Hardstuck para os Challenge Modes de Fractal.', href: '/guias/recursos-uteis.html#secao-3' },
      { tipo: 'novo', area: 'site', texto: 'Esta página de Novidades. Quando sair uma atualização, o botão Novidades, no topo dos guias, ganha um ponto dourado e abre um balão avisando o que mudou.' },
      { tipo: 'novo', area: 'site', texto: 'Ao mandar o link do site no Discord ou no WhatsApp, agora aparece uma prévia com imagem, título e descrição.' },
      { tipo: 'atualizado', area: 'site', texto: 'Reescrevemos o texto de todos os guias para ficar mais claro: menos jargão sem explicação e frases mais diretas. Nenhuma informação mudou por causa disso.' },
    ],
  },
];

for (const { id, taxonomia } of NOVIDADES) {
  if (taxonomia === undefined) continue;
  const [problema] = problemasTaxonomia(taxonomia, 'novidade');
  if (problema) {
    const campo = problema.campo ? `taxonomia.${problema.campo}` : 'taxonomia';
    throw new Error(`Novidade ${id}, ${campo}: ${problema.mensagem}`);
  }
}

export const ultimaNovidade = NOVIDADES[0];
/** a novidade ainda é recente (nos AVISO_DIAS dias seguintes à data, contados na build): ganha o selo "Novo" */
export const recente = (n: Novidade) => (Date.now() - Date.parse(`${n.data}T00:00:00Z`)) / 864e5 <= AVISO_DIAS;
/** quando o selo "Novo" de uma novidade vence (data + AVISO_DIAS): o Selo com `expira` some sozinho no navegador
    depois disso, mesmo que o site não seja publicado de novo */
export const expiraNovo = (n: Novidade) => new Date(Date.parse(`${n.data}T00:00:00Z`) + AVISO_DIAS * 864e5).toISOString();

const MESES = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
// "2026-11-17" -> "17 nov. 2026"
export const dataCurta = (iso: string) => {
  const [a, m, d] = iso.split('-').map(Number);
  return `${d} ${MESES[m - 1]} ${a}`;
};

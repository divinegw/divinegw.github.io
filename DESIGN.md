---
name: design-system-divine
description: Sistema de design do site novo da guilda DIVINE (Guild Wars 2), em site-next/ (Next.js + Tailwind v4 + shadcn/ui). Só tema escuro, Inter + JetBrains Mono, ouro como destaque único. Use ao criar ou alterar qualquer página, componente ou estilo do site-next/. O site em Astro (site-astro/), enquanto estiver no ar, segue o site-astro/DESIGN-codex.md.
---

# Sistema DIVINE

As fundações foram aprovadas em 23/11/2026 e já são usadas no sorteio do Next. Os tokens estão em [`site-next/app/globals.css`](site-next/app/globals.css). Para consultar as peças e seus estados, rode `npm run dev` em `site-next/` e abra `/design-system`. As páginas que vêm do Astro seguem [`site-astro/DESIGN-codex.md`](site-astro/DESIGN-codex.md).

Fractals é o piloto do sistema de leitura dos guias no Next. Veja as decisões de 13/12/2026 no fim deste documento.

## Produto

O Manual da Guilda DIVINE: guias de Raids, Fractals, Dungeons e Endgame para o jogador chegar sabendo o que fazer, e as ferramentas da guilda (sorteio, galeria, novidades). Muita gente chega por um link do Discord, direto numa seção, no celular, logo antes de uma run. O sorteio roda durante a live.

## Clima

**Limpo e moderno.** A energia vem do conteúdo (as artes da guilda, o vídeo do boss, o relógio do sorteio, os nomes entrando), não de enfeite.

O dourado também marca metadados de destaque nos cards, como categoria, nível e mês de revisão.

Nunca parecer: **cassino** (roleta piscando, dourado brega), **template de IA** (gradiente roxo, card com brilho, ícone em tudo) ou **site antigo de jogo** (pergaminho, borda ornamentada, fonte medieval).

Referências: Linear (tipografia firme, cinzas bem escalonados, borda fina), Vercel e Raycast (fundo quase preto, um destaque só), Twitch Predições (número grande, barra que esvazia), Discord (lista de membros).

## Marca

- **Logo.** Use a marca DIVINE monocromática branca com o nome serifado na barra do topo, no menu móvel e no rodapé. O emblema da guilda é o favicon.
- **Fontes** (OFL, servidas pelo site, só o subconjunto latino): **Inter** em tudo; **JetBrains Mono** só em ID (`Nome.1234`), código, número pequeno e dado (nível, horário). Número grande (relógio) em Inter com algarismos de largura fixa: o zero da mono tem um ponto e parece "Ø" em tamanho grande.
- **Títulos em caixa normal** e Inter firme, sem condensada.
- **Ícones:** Lucide (`lucide-react`), traço 1,75. Um conjunto só.
- **Redes sociais e serviços usam o logo oficial da marca** (Discord, GitHub, YouTube, Twitch...), nunca um ícone genérico parecido (balão de conversa, globo). Desenhos do Simple Icons (CC0) em `site-next/components/divine/icones-marca.tsx`, na cor do texto, ao lado do nome da rede.

## Cor

Base quase preta, cinzas neutros e ouro da DIVINE como destaque. Quando há dois valores de contraste sem rótulo, a ordem é fundo da página e fundo do card. Confira o contraste na superfície que o componente realmente usa.

| Papel (classe) | Valor | Contraste | Uso |
|---|---|---|---|
| `background` | `#0B0B0C` | — | fundo da página |
| `surface` (= `card`) | `#121214` | — | cards, painéis, sumário |
| `fill-1` / `fill-2` | `#18181B` / `#202024` | — | campo, botão secundário / pressionado, linha ativa |
| `border` | `#27272B` | — | borda de card |
| `border-hover` | `#3F3F46` | — | borda no hover (decorativa) |
| `border-field` (= `input`) | `#62626C` | 3,10:1 com `surface` · 2,94:1 com `fill-1` | borda de campo |
| `divider` | `#1E1E22` | — | linha entre itens |
| `foreground` | `#EDEDED` | 16,8 / 16,0 | texto |
| `muted-foreground` | `#A1A1AA` | 7,7 / 7,3 · 6,91:1 com `fill-1` | apoio, legenda |
| `placeholder` | `#82828B` | 4,65:1 com `fill-1` · 4,91:1 com `surface` | exemplo no campo vazio |
| `disabled` | `#52525B` | 2,5 | peça desativada (isenta) |
| `tint-hover` / `-selected` / `-pressed` | branco 5% / 8% / 11% | — | peças sem borda |
| **`primary`** | **`#E2B254`** | 10,1 | botão principal, item ativo, barra do relógio |
| `primary-hover` / `-pressed` | `#EBC274` / `#C99A3C` | — | estados do botão principal |
| `primary-foreground` | `#0B0B0C` | 10,1 | texto sobre o ouro |
| `primary-text` | `#EEC066` | 11,6 / 11,0 | ouro como texto: link, número do capítulo, "Você" |
| `primary-bg` / `-border` | ouro 10% / 32% | — | área tingida: selecionado, vencedor |
| `ring` | `#EEC066` | 11,6 | anel de foco do teclado |
| `urgente` + `-bg` | `#FF8A3D` | 8,4 / 8,0 | só relógio e prazo (últimos 10 s) |
| `aberto` + `-bg` | `#4ADE80` | 11,3 / 10,7 | só a etiqueta "Aberto" |
| `destructive` + `-bg` + `-border` | `#F87171` | 7,1 / 6,8 | erro, "não confirmou" |
| `overlay` | preto 70% | — | atrás de diálogo |

**Cores do jogo**, só em ícone, ponto e etiqueta, nunca em botão nem em texto corrido, e sempre com o nome escrito ao lado:
- Profissões (`prof-guardian` … `prof-necromancer`): 6,5 a 13,6 sobre o fundo; fundo da etiqueta com a cor a 16%.
- Raridades (`rare`, `exotic`, `ascended`, `legendary`): 5,0 a 13,3; só no ícone do prêmio.
- O Warrior e o Rare são amarelos perto do ouro: por isso o nome ao lado é obrigatório.

## Tipo

| Classe | Tamanho / entrelinha | Uso |
|---|---|---|
| `text-caption` | 12 / 16 | etiqueta, "há 2 min"; `.rotulo` = caixa alta +0,06em |
| `text-small` | 14 / 20 | apoio, lista, sumário |
| `text-body` | 16 / 24 | interface, campo (16: o iPhone não dá zoom) |
| `text-prose` | 17 / 28 | texto corrido dos guias, em `max-w-prose` (68 caracteres) |
| `text-lead` | 18 / 28 | abertura de guia e de capítulo |
| `text-title` | 22 / 28 | título de card (h3), nome do prêmio |
| `text-heading` | 28 → 36 / 1,1 | capítulo do guia (h2) |
| `text-page` | 36 → 56 / 1,05 | nome do guia, título de página (h1) |
| `text-display` | 40 → 72 / 1 | relógio, nome do vencedor |

Pesos: 400 texto, 500 rótulo, 600 título e botão, 700 h1 e display. A Inter usa as variantes `cv11` ("a" de um andar) e `ss01` (algarismos abertos), herdadas do protótipo aprovado. Títulos grandes com `tracking-titulo` (-0,02em). `.dado` liga a JetBrains Mono com algarismos de largura fixa.

## Espaço, cantos, sombra, tamanhos

- **Espaço:** base 4 (a escala do Tailwind). Usados: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.
- **Cantos:** `rounded-sm` 6 (etiqueta) · `rounded-md` 10 (botão, campo, linha) · `rounded-lg` 14 (card) · `rounded-xl` 20 (diálogo, folha) · `rounded-full`.
- **Sombra, só no que flutua:** `shadow-float` (menu, popover, aviso rápido) e `shadow-strong` (diálogo). Card não tem sombra, tem borda.
- **Controles:** `h-control-sm` 36 · **`h-control` 44** (toque mínimo) · `h-control-lg` 52. Ícone 16 / 20 / 28.

## Larguras

| Classe | Valor | Uso |
|---|---|---|
| margem lateral | 16 no celular · 32 a partir de 900 px | página |
| `max-w-page` | 1120 | home, sorteio, galeria |
| `max-w-prose` | 68ch | texto dos guias |
| `max-w-toc` | 240 | sumário "Neste guia" (computador) |
| `max-w-form` | 440 | formulário e resultado do sorteio |
| `max-w-list` | 360 | lista de participantes (computador) |

Celular primeiro: 390 px é a tela principal; computador a partir de 900 px.

## Movimento

Use 120 ms como padrão de transição para hover e pressão, 200 ms para entrada de participante ou troca de estado e 360 ms para abrir diálogos. A curva padrão é `ease-divine`. Durante o carregamento, o ícone gira e o esqueleto pulsa. Com a preferência por movimento reduzido, o esqueleto fica estático, o vencedor aparece direto e o ícone de carregamento gira mais devagar, com 2 s por volta.

## Regras de interação (valem para todo componente)

| Estado | Com borda (card, campo, secundário) | Sem borda (fantasma, item de menu, linha) | Principal (ouro) |
|---|---|---|---|
| hover | só a borda muda de tom, ficando mais visível (`border-hover`; campo: `border-field-hover`) | véu `tint-hover` | clareia (`primary-hover`) |
| pressionado | fundo `fill-2` | véu `tint-pressed` | escurece (`primary-pressed`) e encolhe 2% |
| foco | só do teclado: anel de 2 px `ring`, afastado 2 px; campo: borda `ring` + 1 px | igual | igual |
| desativado | fundo `fill-1`, texto `disabled`, sem opacidade, cursor proibido | texto `disabled` | vira cinza como o com borda |
| carregando | troca o ícone por um giro; mesma largura e altura; clique bloqueado (também em link) | igual | igual |
| selecionado | `primary-bg` + borda `primary-border`; o peso da letra não muda | véu `tint-selected` | — |

**Barras de rolagem (regra do site inteiro):** finas, sem setas e sem trilho. A da página fica sempre visível; em listas e painéis com rolagem própria, a barra só aparece com o mouse em cima ou com o foco do teclado dentro (globals.css). Nada de barra padrão do sistema.

E mais: no máximo um botão principal por tela (por isso o "Entrar no Discord" do rodapé é secundário); itens de lista e menu com 4 px entre si; o esqueleto tem o tamanho do que vai entrar; aviso que muda sozinho é anunciado ao leitor de tela só quando muda de estado (não o relógio a cada segundo).

## Como a gente escreve

Siga o padrão editorial de [`VOZ.md`](VOZ.md). No guia, situe a pessoa na luta e explique como reconhecer a mecânica, o que fazer e o efeito da ação quando isso ajuda a decidir. Na interface, o botão nomeia a ação e o erro indica o próximo passo. Preserve os nomes do jogo em inglês. Use datas como 23/11 e horas como 21h30.

## Componentes

Os componentes do shadcn ficam em `site-next/components/ui/` e se ajustam no próprio arquivo. As peças próprias ficam em `site-next/components/divine/`. A vitrine reúne exemplos dos componentes implementados.

| Componente | Onde | Variantes | Situação |
|---|---|---|---|
| Botão | `ui/button.tsx`, `ui/button-variants.ts` | principal, secundário (`secondary` e `outline`), fantasma, link, perigo · sm, padrão e lg, também nos botões de ícone | Etapa 1 |
| Campo, rótulo, área de texto | `ui/input.tsx`, `ui/label.tsx`, `ui/textarea.tsx` | normal, erro, desativado | Etapa 1 |
| Abas | `ui/tabs.tsx` | trilho `fill-1` com 6 px de folga e cantos concêntricos (trilho 14, aba 8); ativa com véu `tint-selected`, sem borda; quando não cabem numa linha, dividem a largura por igual (nunca uma aba sozinha) | Etapa 1 |
| Card | `ui/card.tsx` | título em h3 (prop `as` para outro nível) | Etapa 1 |
| Campo com rótulo, ajuda e erro | `divine/Campo.tsx` | liga id, `aria-describedby` e `aria-invalid`; erro com `role="alert"` | Etapa 1 |
| Etiqueta | `ui/badge.tsx` | neutra, ouro, aberto, urgente, perigo | Etapa 1 |
| Diálogo, confirmação, folha | `ui/dialog.tsx`, `ui/alert-dialog.tsx`, `ui/sheet.tsx` | — | Etapa 1 |
| Aviso rápido | `ui/sonner.tsx` | — | Etapa 1 |
| Esqueleto, barra de progresso, separador, dica, rolagem | `ui/skeleton.tsx`, `ui/progress.tsx`, `ui/separator.tsx`, `ui/tooltip.tsx`, `ui/scroll-area.tsx` | progresso: `tom` ouro ou urgente (últimos 10 s) | Etapa 1 |
| Faixa de arte do topo (TopoArte) | `divine/TopoArte.tsx` | faixa decorativa da guilda de ponta a ponta, de 180 a 260 px, com degradê até o fundo. No sorteio, o h1 fica sobre a parte de baixo. Artes em `public/assets/artes/`, com 640, 1024 e 1600 px de largura | Etapa 3 |
| Barra do topo, rodapé, logo | `divine/` | no computador, "Guias" abre `/guias.html`; os 6 guias ficam no menu do celular e no rodapé | Etapa 1 |
| Relógio, lista de pessoas, faixa de aviso, vazio, barra de quem organiza | `divine/` | — | Etapa 2 (sorteio) |
| Busca nos guias | `divine/BuscaGuias.tsx` | campo na barra a partir de 900 px; lupa abre o campo abaixo da barra no celular; resultados em painel abaixo do campo | Etapa 1 |
| Tabela e accordion | `ui/` | — | Etapas 4 e 5 |

## Decisões de 12/12/2026

- A assinatura monocromática da navegação passa a ser usada também no rodapé e nas capas dos guias em Astro.
- A home e o 404 usam a arte da capa de Endgame. A abertura da home apresenta os guias, com o sorteio na navegação e no rodapé.
- O mantenedor escolheu manter a disposição atual da home. O campo de busca fica à vista na barra do topo no computador.

## Decisões de 13/12/2026 · leitura dos guias

O piloto é `/guias/fractals.html`. Para adotar o padrão em outra rota, importe `app/guias/leitura.css` depois do layout e ative `leitura` em `GuiaLayout`. A classe `.guia-leitura` delimita os estilos. A base anterior de `guia.css` continua disponível para as páginas em migração.

- **Capa.** Use a arte e o foco do guia. Deixe a parte superior livre no celular e a direita no computador. Identificação, h1, descrição, autoria e revisão formam uma coluna. A data leva às novidades.
- **Navegação.** Até 899 px, o sumário abre por capítulo antes do texto. A partir de 900 px, todas as subseções ficam disponíveis na lateral com rolagem e indicação da seção atual. Entre 900 e 1099 px, os Favoritos dividem essa lateral com o sumário. A partir de 1100 px, a lista ganha a lateral direita, sem deslocar a leitura ao salvar. O contador e a lista só aparecem com itens.
- **Leitura.** Limite de 68ch, prosa de 17/28, 16 px até a primeira seção, 40 entre subseções e 64 após o capítulo. Use imagens alinhadas ao texto, notas com filete e tabelas com cabeçalho destacado e números à direita. Encerre com créditos e um único Próximo guia, com destino editorial opcional em `seguinte`.
- **Miniaturas dos guias.** Defina o foco de cada wallpaper com `object-position` no card. Preserve o rosto do personagem ou, em paisagens, o detalhe que identifica o lugar. Confira todas as miniaturas renderizadas no desktop e a 390 px, com títulos, escalas e botões visíveis. Se algum deles cobrir o foco, ajuste o recorte pela largura do card. Preserve as dimensões do card e a arte original da galeria.
- **Encontros.** A largura do card governa o recorte e a disposição. Abaixo de 520 px, os dados passam para baixo do nome e o painel empilha resumo e mecânicas. Estrela no alto à direita, ações de 44 px sem contornos individuais, controle de CM agrupado. A seleção usa forma e cor. Escape fecha a ficha e devolve o foco.
- **Só Fractals.** `fractals/fractals.css` trata os quatro tiers, o destaque de AR, as escalas, o selo CM e a comparação de vida quando há valores confirmados. Os 25 encontros e as sete fichas continuam no MDX. Mantenha a chave `divine-fractals-favoritos`, os IDs de encontro e os links diretos `#cm-…`.

## Decisões de 13/12/2026 · catálogo de guias

- Em `/guias.html`, deixe a busca à vista e reúna as opções em um botão Filtros com contador. Use a mesma folha no celular e no computador para manter a lista próxima do campo. “Ver resultados” move o foco para o resumo da lista. Escape e o X devolvem o foco ao botão.
- A busca do catálogo encontra termos nos guias e prioriza os cards com o termo no título. A busca do topo oferece links para as seções.

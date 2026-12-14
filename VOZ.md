# Como escrever para a DIVINE

O objetivo de um guia é ajudar alguém a tomar a próxima decisão no jogo. Escreva em português do Brasil, com os nomes oficiais do jogo em inglês. Use a linguagem de quem joga e explique termos como *stack*, *CC* e *breakbar* quando a ação depender deles. Quem chegou direto de um link do Discord precisa conseguir usar o trecho.

## Guias

- **Capa e capítulos.** Revise a descrição da capa junto com o guia inteiro. Diga o que o jogador vai conseguir decidir ou fazer. Depois de cada título de capítulo, entre direto no primeiro bloco, sem parágrafo de apresentação. Na revisão, inclua também avisos, tabelas, instruções, fichas e créditos.
- **Antes da luta**, explique o que preparar ou combinar quando isso afetar o encontro. Diga quem precisa agir se a instrução for só para o tank, para quem recebeu uma marca ou para quem estiver fazendo uma função específica.
- **Durante a luta**, mostre como reconhecer a mecânica e o que fazer no momento. Use sinais concretos que a pessoa verá no jogo, como uma marca, a barra do boss ou uma mudança na arena. Explique o efeito da ação quando ele ajudar a escolher entre duas respostas.
- **Por fase**, agrupe o que acontece junto. Dê destaque às ações que evitam uma morte ou travam o progresso. Um resumo curto ajuda quem já conhece a luta a achar essas ações. O texto mais abaixo ensina quem ainda está aprendendo.
- **No Challenge Mode**, mantenha a explicação no próprio encontro. A parte do modo normal apresenta a mecânica compartilhada e a ficha de CM mostra o que muda na decisão, no tempo disponível ou na punição. Use o vídeo para mostrar como a mecânica aparece no jogo. Confira se o texto já dá a instrução principal.
- **Conferência**, valide detalhes como cores, ordem, limites, causas e exceções antes de acrescentá-los. Priorize a wiki oficial e notas da ArenaNet para os fatos. Trate recomendações de composição ou posicionamento como estratégias quando houver alternativas. Use os guias da comunidade como referência de estrutura e escreva a explicação com palavras próprias. Preserve os créditos dos vídeos e as âncoras existentes.

Os itens acima servem para decidir o que a pessoa precisa ler. Um parágrafo só precisa dos detalhes que ajudam naquela decisão. Quando a definição for a informação mais importante, ela pode vir primeiro.

### Exemplo de explicação

No trecho atual de Kinfall, a ficha de CM avisa que pisar nos círculos com X vermelho é fatal. Quem chegou ali sem conhecer o Cryoflash ainda precisa descobrir para que servem os círculos e quando deve usá-los. [Guia de Fractals](site-astro/src/content/guias/fractals.mdx)

> **Cryoflash.** Depois das linhas de gelo, o Whispering Shadow prepara uma explosão que pega o chão da sala ou o ar. Olhe para o boss. Se aparecer uma esfera acima dele, fique no chão e passe longe dos círculos que te lançam para cima. Se ele girar sem a esfera, entre em um círculo para subir antes da explosão no chão.

A amostra usa a animação para ligar as duas versões do ataque às respostas do jogador. O guia do GuildJen separa as animações. A wiki de Guild Wars 2 documenta as duas versões e o uso dos círculos. [GuildJen, Kinfall](https://guildjen.com/kinfall-fractal-guide/), [Guild Wars 2 Wiki, Kinfall](https://wiki.guildwars2.com/wiki/Kinfall_Fractal)

O guia de Vale Guardian começa pelo que o grupo precisa combinar e dá as instruções no momento da luta em que elas importam. [Snow Crows, Vale Guardian](https://snowcrows.com/guides/raid-encounters/spirit-vale/vale-guardian)

## Interface e novidades

- Botão diz a ação, como “Participar” ou “Copiar link”. Aviso ou erro diz o que aconteceu e o que a pessoa pode fazer agora. Num passo a passo, indique o nome do botão ou campo e onde encontrá-lo se for necessário.
- Card e novidade dizem o que a pessoa encontra ou consegue fazer. Quando a guilda é quem agiu, `nós` ou `a gente` cabem. Preserve os termos usados pelo público, como `wallpaper`, `menu` e `squad`. Registre mudanças visíveis em `site-astro/src/novidades.ts` com link para o trecho e título de até seis palavras com exclamação. Agrupe mudanças do mesmo assunto na entrada do dia.

Exemplos escritos pelo mantenedor, para esses contextos:

> **Galeria de wallpapers e novo visual!** Agora você pode usar as artes dos guias como wallpapers. Também demos uma renovada no menu e na navegação do site, deixando o visual mais organizado e padronizado em todas as páginas.

> Das 8 wings aos Raid Encounters, confira os guias e vídeos de cada boss para entender melhor os encontros antes de entrar na luta.

## Revisão editorial

Leia a seção como quem está prestes a entrar na luta. Sem abrir o vídeo nem uma wiki, diga o que você procura na tela e como vai reagir. Se a resposta depender de role, fase ou modo de dificuldade, procure essa distinção no próprio texto. Registre a lacuna com arquivo e linha antes de sugerir a correção. Confira os fatos com as fontes, os créditos e os links.

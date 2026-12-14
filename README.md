<div align="center">

<a href="https://divinegw.github.io/"><img src="site-astro/public/readme/banner.jpg" alt="Arte de Guild Wars 2: personagens descansando diante da lareira" width="100%"></a>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="site-astro/public/readme/logo-escuro.png">
  <img src="site-astro/public/readme/logo-claro.png" alt="Brasão da guilda DIVINE" width="88">
</picture>

# Guild DIVINE

**O manual da guilda para o conteúdo em grupo de Guild Wars 2.**<br>
Raids, Fractals e Dungeons explicados em português, com vídeo de cada boss.

<br>

<a href="https://divinegw.github.io/"><img src="https://img.shields.io/badge/Abrir_o_site-0a7487?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Abrir o site" height="36"></a>&nbsp;<a href="https://discord.gg/7fHMRW2xvt"><img src="https://img.shields.io/badge/Discord_da_guilda-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="Entrar no Discord da guilda" height="36"></a>&nbsp;<a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/Quero_ajudar-8a5f0e?style=for-the-badge&logo=github&logoColor=white" alt="Como contribuir com o site" height="36"></a>

</div>

<br>

## [Catálogo de guias](https://divinegw.github.io/guias.html)

Abra o catálogo para filtrar os guias ou escolha um dos seis abaixo.

> [!TIP]
> Nunca entrou num squad? Comece pelo **Endgame**. Ele explica boons, roles e builds, que os outros guias já dão por sabidos.

<table>
<tr>
<td width="33%" valign="top">
<a href="https://divinegw.github.io/guias/endgame.html"><img src="site-astro/public/readme/endgame.jpg" width="100%" alt="Guia de Endgame"></a>
<p><a href="https://divinegw.github.io/guias/endgame.html"><b>Endgame</b></a>&nbsp;&nbsp;<sub>comece por aqui</sub></p>
<p>O básico antes do primeiro squad: boons, roles e builds.</p>
</td>
<td width="33%" valign="top">
<a href="https://divinegw.github.io/guias/raids.html"><img src="site-astro/public/readme/raids.jpg" width="100%" alt="Guia de Raids"></a>
<p><a href="https://divinegw.github.io/guias/raids.html"><b>Raids</b></a></p>
<p>Das 8 wings aos Raid Encounters, com vídeo de cada boss e o que muda no CM.</p>
</td>
<td width="33%" valign="top">
<a href="https://divinegw.github.io/guias/fractals.html"><img src="site-astro/public/readme/fractals.jpg" width="100%" alt="Guia de Fractals"></a>
<p><a href="https://divinegw.github.io/guias/fractals.html"><b>Fractals</b></a></p>
<p>Tiers, Agony Resistance e o Challenge Mode das 7 Fractals que têm um.</p>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://divinegw.github.io/guias/dungeons.html"><img src="site-astro/public/readme/dungeons.jpg" width="100%" alt="Guia de Dungeons"></a>
<p><a href="https://divinegw.github.io/guias/dungeons.html"><b>Dungeons</b></a></p>
<p>As 8 dungeons clássicas de Tyria, com a entrada e um vídeo de cada path.</p>
</td>
<td width="33%" valign="top">
<a href="https://divinegw.github.io/guias/recursos-uteis.html"><img src="site-astro/public/readme/recursos-uteis.jpg" width="100%" alt="Guia de Recursos Úteis"></a>
<p><a href="https://divinegw.github.io/guias/recursos-uteis.html"><b>Recursos Úteis</b></a></p>
<p>Sites e ferramentas da comunidade, organizados por assunto.</p>
</td>
<td width="33%" valign="top">
<a href="https://divinegw.github.io/guias/cursores.html"><img src="site-astro/public/readme/cursores.jpg" width="100%" alt="Guia do Divine Prisma"></a>
<p><a href="https://divinegw.github.io/guias/cursores.html"><b>Divine Prisma</b></a></p>
<p>Cursores feitos pela guilda, com instalador para o Nexus.</p>
</td>
</tr>
</table>

## Para baixar

| Download | O que vem |
|---|---|
| **[Wallpapers](https://divinegw.github.io/galeria.html)** | As artes dos nossos guias em alta resolução, 3200 px. |
| **[Perfil do Zyanore para o ArcDPS](https://divinegw.github.io/downloads/arcdps-zyanore.zip)** | As janelas de DPS do Zyanore, com a fonte e um passo a passo. O [Endgame](https://divinegw.github.io/guias/endgame.html#arcdps) mostra como instalar. |
| **[Divine Prisma](https://github.com/divinegw/divine-prisma)** | Os cursores, com instalador para o Nexus e versão `.cur` para o YoloMouse. |

## Quer ajudar?

Achou um erro, um boss mudou ou falta um vídeo? Você pode corrigir direto aqui, até pelo navegador. O [guia de contribuição](CONTRIBUTING.md) mostra o caminho mais curto. Prefere só avisar? [Abra uma issue](https://github.com/divinegw/divinegw.github.io/issues/new) ou chame a gente no [Discord](https://discord.gg/7fHMRW2xvt).

## Como editar e testar

Os seis guias ficam em [arquivos MDX](site-astro/src/content/guias/). Para corrigir um trecho pelo navegador, siga o [passo a passo de contribuição](CONTRIBUTING.md). Consulte também o [guia de escrita](VOZ.md) e o [sistema de design](DESIGN.md).

Para ver o resultado localmente, use **Node.js 24** na raiz do repositório.

~~~sh
npm ci --prefix site-astro
npm ci --prefix site-next
npm run dev --prefix site-next
~~~

Abra [a página inicial](http://localhost:3000/) ou [o catálogo](http://localhost:3000/guias). Se o servidor já estiver na porta 3000, reutilize-o.

## Como o site chega ao GitHub Pages

O [workflow Site](.github/workflows/site.yml) gera a base estática com Astro, testa o Next.js e exporta as páginas. O [script de junção](site-next/scripts/juntar.mjs) reúne as rotas, os arquivos e o índice de busca em `site-astro/dist/`. O QA confere o resultado combinado, incluindo os links compartilhados no Discord.

Cada pull request passa por essas verificações. Na `main`, o GitHub Pages publica a pasta validada. [Acompanhe as execuções](https://github.com/divinegw/divinegw.github.io/actions/workflows/site.yml) ou consulte os [comandos para testar localmente](site-next/README.md#comandos).

<details>
<summary><b>Créditos</b></summary>
<br>

- **Texto dos guias:** membros da guilda DIVINE. O autor de cada guia aparece no topo dele.
- **Ilustrações:** feitas pela guilda a partir de artes, capturas e telas de carregamento de Guild Wars 2 e de prints tirados no jogo pela guilda e por jogadores da comunidade, mudando só o estilo.
- **Ícones e fontes:** [Lucide](https://lucide.dev) (ISC), Mona Sans e Geist Mono (SIL Open Font License, com as licenças em `site-astro/public/assets/fonts/`).

A lista completa, com cada imagem da Guild Wars 2 Wiki, cada canal de vídeo e cada licença, está na página de [Créditos](https://divinegw.github.io/creditos.html).

</details>

<br>

<div align="center">

<sub>Guild Wars 2 e todos os nomes, artes e ícones do jogo pertencem à ArenaNet e são usados conforme os <a href="https://www.arena.net/en/legal/content-terms-of-use">Content Terms of Use</a>.<br>Este é um site de fã, sem fins comerciais e sem vínculo com a ArenaNet.</sub>

</div>

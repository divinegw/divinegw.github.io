# Como editar o site da Guild DIVINE

Guia prático para mudar textos, imagens e visual, testar e publicar no GitHub Pages.
O Next.js renderiza os guias em MDX de `site-astro/`. Veja a [exportação híbrida](site-next/README.md#comandos). Veio de fora da guilda e quer mandar uma correção? Comece pelo [`CONTRIBUTING.md`](CONTRIBUTING.md).

---

## 1. Como a pasta está organizada

```
divinegw.github.io/
├── .github/workflows/site.yml  ← o GitHub gera, testa e publica o site sozinho
├── publicar.ps1                ← testa aqui e envia para o GitHub
├── COMO_EDITAR.md              ← este guia
├── CONTRIBUTING.md             ← como alguém de fora manda uma correção
├── DESIGN.md                   ← visual do site novo (site-next/); o do Astro está em site-astro/DESIGN-codex.md
├── VOZ.md                      ← como a guilda escreve
├── site-next/                  ← páginas, componentes e estilos do Next.js
└── site-astro/
    ├── src/content/guias/      ← TEXTO DOS GUIAS (um .mdx por guia: você edita aqui)
    ├── src/site.ts             ← nome do site, data "Atualizado em" e textos da página inicial
    ├── src/assets/guias/       ← fotos e artes de cada guia (uma pasta por guia)
    ├── src/assets/home/        ← arte do topo da página inicial
    ├── src/assets/icones/      ← ícones dos cards, das linhas e dos boons
    ├── src/styles/tokens.css   ← cores, fontes, espaçamentos (os tokens do DESIGN-codex.md)
    ├── src/styles/divine.css   ← estilo dos blocos; inicio.css = página inicial
    ├── src/components/         ← blocos usados nos guias (Card, Item, Wing...)
    ├── src/layouts/Guia.astro  ← estrutura de um guia (topo, sumário, rodapé)
    ├── scripts/                ← testes (qa/)
    ├── README.md               ← como escrever um guia, com exemplos de cada bloco
    └── dist/                   ← O SITE PRONTO (gerado; fica fora do git)
```

> **Regra de ouro:** nunca edite `site-astro/dist/`. É gerado e sobrescrito a cada build.

> **Site novo em construção:** a próxima versão do site (Next.js + shadcn/ui, só tema escuro) está sendo feita na pasta `site-next/`, em etapas. Enquanto isso, o site publicado continua vindo do `site-astro/`, e só as páginas já prontas no site novo entram por cima dele (lista `ROTAS` em `site-next/scripts/juntar.mjs`). **Quem edita guias não precisa mexer em nada:** continue pelo `site-astro/`. Só quem mexe no `site-next/` precisa ler o `site-next/README.md`.

---

## 2. O ciclo de edição

1. Edite o arquivo indicado na seção 3.
2. Use o servidor em <http://localhost:3000/>. Se a porta estiver livre, rode `npm run dev` em `site-next/`.
3. Pare o servidor antes de [gerar e testar o site híbrido](site-next/README.md#comandos).
4. **Publicar** (na pasta do projeto):
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\publicar.ps1 -Mensagem "O que mudou"
   ```
   O script testa tudo de novo, faz o commit e envia para <https://github.com/divinegw/divinegw.github.io>. O GitHub Actions testa mais uma vez e publica em <https://divinegw.github.io/> em 2 a 5 minutos. Acompanhe na aba **Actions** do repositório.

   Pull request de outra pessoa: o Actions testa sozinho. Com o ✓ verde e a revisão feita, clique em **Merge pull request** e o site atualiza.

**Primeira vez neste computador?** Instale o Node.js 24, o Git e o GitHub CLI. Os testes usam o Google Chrome e podem usar o Microsoft Edge no Windows. Depois rode uma vez:
```powershell
gh auth login --web
cd site-astro
npm ci
```

---

## 3. Quero mudar… → onde

| Quero mudar | Arquivo |
|---|---|
| Texto de um guia | `site-astro/src/content/guias/<guia>.mdx` |
| Título, frase, arte e chips do topo de um guia | frontmatter (entre os `---`) no início do `.mdx` |
| Arte do topo de um guia (e do card na página inicial) | troque `src/assets/guias/<guia>/arte.jpg` (wallpaper largo, sem faixas pretas) |
| Arte do topo da página inicial | troque `src/assets/home/arte.jpg` |
| Nome do site e data "Atualizado em…" | `SITE` em `src/site.ts` |
| Textos e tags dos cards da página inicial | `INICIO` em `src/site.ts` |
| Logo (brasão) | `src/assets/emblema-claro.png` e `emblema-escuro.png` |
| Cores, fontes, espaçamentos | `src/styles/tokens.css` (leia o `site-astro/DESIGN-codex.md` antes); estilo dos blocos em `src/styles/divine.css` |
| Guia novo | crie `src/content/guias/<nome>.mdx`; a página `/guias/<nome>.html` e o sumário saem sozinhos |
| Anunciar uma atualização (página Novidades, ponto em "Novidades" na barra, aviso e faixa da home) | acrescente uma entrada **no topo** de `NOVIDADES` em `src/novidades.ts`, com um `id` novo (explicação no próprio arquivo). O id novo é o que faz o aviso aparecer de novo para quem já viu o anterior |
| Galeria de wallpapers | `site-next/conteudo/galeria.ts` e as artes em `site-next/conteudo/imagens-galeria/`. Use `node scripts/importar-galeria.mjs` a partir de `site-next/` para importar os JPGs da guilda. O build gera as prévias WebP. O PNG de 3200 px continua no release `galeria-v1` |
| Créditos e licenças | `site-next/conteudo/creditos.ts` reúne fontes de imagens, ícones, vídeos e sites consultados. Os avisos e links das licenças ficam em `site-next/app/creditos/page.tsx` |
| Imagem e texto da prévia do link (Discord, WhatsApp) | `site-next/conteudo/metadados.ts` para a home e páginas institucionais. Nos guias, `src/components/Cabeca.astro` usa a arte, o título e a `description` do frontmatter |

Imagens podem ser `.jpg`, `.png` ou `.webp`, de qualquer tamanho: a build gera as versões menores para celular.

---

## 4. Como escrever um guia

Tudo está no `site-astro/README.md`, com exemplos de cada bloco: capítulos (`##`), cards (`<Card>`), linhas com ícone (`<Item>`), avisos (`<Aviso>`), imagens e banners, Wings e bosses, Dungeons e paths, recursos e o sumário "Neste guia".

### Catálogo da página inicial

Crie o MDX em `site-astro/src/content/guias/` com `title`, `description`, `arte` e `taxonomia`. Use um nome de arquivo em minúsculas, com letras sem acento, números e hífens. O nome vira o slug, usado em `/guias/<slug>.html`. Se o MDX já define `slug` no frontmatter, o catálogo usa esse valor no mesmo formato.

O Next gera o catálogo e as capas antes de iniciar o servidor de desenvolvimento e antes da exportação estática. Se o servidor já estiver rodando, execute `npm run catalogo` em `site-next/` após adicionar, remover ou editar um MDX. O gerador atualiza `conteudo/gerado/catalogo.json` e `public/assets/catalogo/`.

O catálogo segue a ordem de categorias de `valoresTaxonomia.categoria` em `site-next/conteudo/taxonomia.ts`. Dentro de uma categoria, guias vêm antes de ferramentas. Dentro do mesmo tipo, a ordem é por slug crescente, sem depender do idioma do sistema. A trilha “Comece por aqui” segue a seleção editorial `TRILHA` em `site-astro/src/site.ts`. A seção “Todos os guias” lista o catálogo completo e oferece filtros pelos valores preenchidos nos itens publicados.

### Taxonomia do conteúdo

Preencha `taxonomia` no frontmatter de cada guia ou ferramenta em MDX. Astro e Next validam os mesmos campos com [`site-next/conteudo/taxonomia.ts`](site-next/conteudo/taxonomia.ts).

```yaml
taxonomia:
  jogo: gw2
  categoria: fractals
  tipo: guia
  nivel: todos
  revisadoEm: '2026-11'
```

| Campo | Valores e uso |
|---|---|
| `jogo` | `gw2` ou `gw3` para conteúdo de um jogo. Use `null` para uma ferramenta ou novidade geral do site. |
| `categoria` | `endgame`, `fractals`, `raids`, `dungeons` ou `recursos` para conteúdo de jogo. Use `site` para conteúdo geral com `jogo: null`. |
| `tipo` | `guia` para conteúdo que ensina ou orienta, `ferramenta` para algo que o visitante usa ou baixa, `novidade` para uma entrada do histórico. |
| `nivel` | `iniciante`, `intermediario`, `avancado` ou `todos` para o público do guia. Use `todos` se ele cobre vários níveis de leitura. Use `null` em ferramentas e novidades. |
| `revisadoEm` | Data em `AAAA-MM-DD`. Use `AAAA-MM` quando o histórico só sustenta o mês. No YAML, deixe a data entre aspas. Atualize quando o conteúdo for revisado. |

Para uma ferramenta em MDX como Divine Prisma, use `tipo: ferramenta`, a categoria do assunto e `nivel: null`. Para uma ferramenta geral com página própria, como o Sorteio, use `tipo: ferramenta`, `categoria: site`, `jogo: null` e `nivel: null` ao registrar seus metadados no módulo de conteúdo da ferramenta.

Em [`site-astro/src/novidades.ts`](site-astro/src/novidades.ts), adicione `taxonomia` às novas entradas. Para uma novidade sobre um guia, use o jogo e a categoria do assunto, com `tipo: novidade` e `nivel: null`. Para uma atualização geral, use o exemplo abaixo. `data` continua sendo o dia do anúncio. Preserve o `id`, que é a âncora pública. Entradas antigas podem ser classificadas quando forem revistas.

```ts
taxonomia: { jogo: null, categoria: 'site', tipo: 'novidade', nivel: null, revisadoEm: '2026-12-12' },
```

Na futura listagem, derive os chips de jogo dos itens do catálogo público. Exiba GW3 a partir do primeiro item publicado desse jogo. Preserve o endereço do conteúdo ao corrigir sua classificação.

### Cuidados no MDX

Três cuidados no `.mdx`:
- Deixe uma linha em branco depois de `<Card ...>` e antes de `</Card>`.
- `<Item>`, `<Aviso>` e `<Recurso>` ficam numa linha só (use `<br/>` para quebrar).
- Não use `{` nem `<` soltos no texto. Se precisar, escreva `\{` ou `&lt;`.

---

## 5. Problemas comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| Build para com `Could not parse expression` ou `Unexpected character` | `{` ou `<` solto no texto do `.mdx` | Escreva `\{` ou `&lt;`. A mensagem diz a linha. |
| `Imagem não encontrada` / `ImageNotFound` | Caminho ou nome do arquivo errado | Confira a pasta em `src/assets/guias/<guia>/`. |
| Ícone aparece vazio | Nome em `icone="..."` não existe | Use o nome de um arquivo de `src/assets/icones/` (sem extensão) ou de um ícone de lucide.dev. |
| Abrir o `.html` com dois cliques fica sem estilo | O site precisa de servidor | Use `npm run dev` ou `npm run preview`. |
| `npm run qa` não abre o navegador | O Chrome ou o Edge não abriu | Confira se o navegador está instalado. No PowerShell, use `$env:BROWSER_CHANNEL='chrome'` ou `$env:BROWSER_CHANNEL='msedge'` antes de rodar o comando. |
| `publicar.ps1` diz "Há mudanças sem commit" | Faltou dizer o que mudou | Rode de novo com `-Mensagem "O que mudou"`. |
| `publicar.ps1` falha no push | Git sem login no GitHub | `gh auth login --web` e, depois, `gh auth setup-git`. |
| ✗ vermelho no pull request ou na aba Actions | Build ou teste falhou no GitHub | Clique em **Details** e leia a última mensagem de erro. Rode `npm run qa` aqui para ver o mesmo erro. |

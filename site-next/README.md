# Site da DIVINE em Next.js

O Next.js renderiza os seis [guias em MDX](../site-astro/src/content/guias/) e as páginas do [catálogo](app/guias/). O Astro fornece a base da exportação estática.

## Comandos

Use Node.js 24 na raiz do repositório. Pare o servidor de desenvolvimento antes da build e reinicie depois com `npm run dev` em `site-next/`.

```powershell
cd site-astro
npm ci
npm run build
cd ..\site-next
npm ci
npm run lint
npm test
npm run build
node scripts/juntar.mjs
cd ..\site-astro
npm run qa
```

- `npm run lint`, `npm test` e `npm run build` (em `site-next/`) conferem o código, garantem que o sorteio dá o mesmo resultado de antes e geram a pasta `out/`, com um `.html` por página.
- `node scripts/juntar.mjs` copia as páginas da lista `ROTAS` para o site atual (`../site-astro/dist/`).
- `npm run qa` (em `site-astro/`) testa tudo. Um dos testes é o contrato dos links do Discord: nenhuma URL ou link com `#` pode sumir.

Para ver enquanto edita: `npm run dev` e abra <http://localhost:3000/design-system>.

Para testar o sorteio com dados extremos (títulos longos, nenhum, 20 abertos, servidor lento ou fora do ar), sem gravar nada no banco: com o `npm run dev` no ar, `node testes/stress/rodar.mjs http://localhost:3000/sorteio`. As fotos vão para `testes/stress/fotos/` (fora do git).

Para validar inscrição, sorteio, confirmação e navegação com dados falsos, rode `node testes/stress/painel-uso.mjs http://localhost:3000/sorteio` com o servidor de desenvolvimento do Next no ar. Os scripts de estresse usam o navegador configurado em `site-astro/scripts/navegador.cjs` e precisam das dependências do Astro instaladas.

## Onde fica cada coisa

| O quê | Onde |
|---|---|
| Páginas (cada pasta vira uma URL) | `app/` |
| Tokens de cor, cantos e tipografia | `app/globals.css` e o [sistema de design da DIVINE](../DESIGN.md) |
| Fontes (licença OFL) | `app/fonts/`; licenças em `public/assets/fonts/` |
| Componentes shadcn (copiados e adaptados) | `components/ui/` |
| Vitrine dos componentes (não vai ao ar) | `app/design-system/page.tsx` |

## Regras

- **O site não tem servidor.** Não use nada do Next que dependa de servidor: `middleware`, server actions, `redirects` e `rewrites`. Na dúvida, pergunte ao mantenedor.
- **A versão 16 do Next mudou muita coisa.** Antes de usar um recurso, leia a documentação que vem junto, em `node_modules/next/dist/docs/`.
- **Componente shadcn se ajusta no próprio arquivo**, em `components/ui/`, nunca com CSS solto em outro lugar. Para trazer um novo: `npx shadcn add <nome>`. Baixar componente novo pede o OK do mantenedor.
- **Use os tokens de cor de `app/globals.css`** por meio das classes do sistema, como `bg-background` e `text-primary-text`.
- **O site é só escuro.** O `<html>` tem sempre a classe `dark`.

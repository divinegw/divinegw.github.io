import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import { createRequire } from "node:module";
import { resolve } from "node:path";

// Site estático no GitHub Pages (divinegw.github.io), servido na raiz, sem servidor.
// O plano está em design-system/plano-site/PLANO.md (fora do git).
const nextConfig: NextConfig = {
  // Gera out/ com um .html por rota: /guias/fractals.html, /sorteio.html (as URLs de hoje).
  output: "export",
  trailingSlash: false,
  // O modo estático não otimiza imagens; as imagens são geradas pelo scripts/imagens.mjs (Etapa 4/5).
  images: { unoptimized: true },
  ...(process.env.NODE_ENV === "development" ? {
    async rewrites() {
      // Mantém os endereços públicos no dev, inclusive para guias adicionados durante a sessão.
      return [
        { source: "/guias.html", destination: "/guias" },
        { source: "/guias/:guia([a-z0-9-]+).html", destination: "/guias/:guia" },
      ];
    },
  } : {}),
  turbopack: {
    // Home e Novidades usam os mesmos dados do Astro durante a migração.
    root: resolve(import.meta.dirname, ".."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const requirePlugin = createRequire(import.meta.url);
const withMDX = createMDX({
  options: {
    remarkPlugins: [
      // A origem do MDX está fora do diretório do Next, então resolvemos daqui.
      requirePlugin.resolve("remark-gfm"),
      requirePlugin.resolve("remark-frontmatter"),
      resolve(import.meta.dirname, "scripts/remark-guia.mjs"),
    ],
    rehypePlugins: [resolve(import.meta.dirname, "scripts/rehype-guia.mjs")],
  },
});

export default withMDX(nextConfig);

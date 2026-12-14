import { guia } from "../../site-astro/src/content/guias/dungeons.mdx"

// O sumário já contém os IDs gerados pelo mesmo compilador que renderiza o guia.
export const indiceDungeons = [
  ...guia.busca,
  ...guia.toc.flatMap((capitulo) => capitulo.subs
    .filter(({ id }) => !guia.busca.some((item) => item.h === `/guias/dungeons.html#${id}`))
    .map(({ id, text }) => ({ t: text, g: "Dungeons", c: capitulo.text, h: `/guias/dungeons.html#${id}` }))),
]

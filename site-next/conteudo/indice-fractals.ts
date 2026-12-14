import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import { guia } from "../../site-astro/src/content/guias/fractals.mdx"
import { escalasDosCardsFractals } from "../../site-astro/src/lib/indice-guias"

export async function indiceFractals() {
  const mdx = await readFile(resolve(process.cwd(), "../site-astro/src/content/guias/fractals.mdx"), "utf8")
  const escalas = escalasDosCardsFractals(mdx)
  return guia.busca.map((entrada) => ({ ...entrada, ...escalas.get(entrada.h.split("#")[1]) }))
}

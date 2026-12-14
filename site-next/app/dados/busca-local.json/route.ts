import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import { parse } from "yaml"
import { indiceDosGuias } from "../../../../site-astro/src/lib/indice-guias"
import { GUIAS, GUIAS_NEXT } from "../../../../site-astro/src/site"
import { guia as raids } from "../../../../site-astro/src/content/guias/raids.mdx"
import { guia as endgame } from "../../../../site-astro/src/content/guias/endgame.mdx"
import { guia as cursores } from "../../../../site-astro/src/content/guias/cursores.mdx"
import { guia as recursos } from "../../../../site-astro/src/content/guias/recursos-uteis.mdx"
import { indiceDungeons } from "@/conteudo/indice-dungeons"
import { indiceFractals } from "@/conteudo/indice-fractals"

export const dynamic = "force-static"

const indicesNext = new Map([
  ["raids", raids.busca], ["endgame", endgame.busca],
  ["dungeons", indiceDungeons], ["cursores", cursores.busca], ["recursos-uteis", recursos.busca],
])

// O índice público continua vindo da junção. No dev, leia o conteúdo atual dos dois sites.
export async function GET() {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 })

  const indices = await Promise.all(GUIAS.map(async ({ guia: id }) => {
    if (id === "fractals") return indiceFractals()
    if (GUIAS_NEXT.has(id)) {
      const indice = indicesNext.get(id)
      if (!indice) throw new Error(`Falta o índice local de ${id}.`)
      return indice
    }

    const arquivo = await readFile(resolve(process.cwd(), "../site-astro/src/content/guias", `${id}.mdx`), "utf8")
    const [, yaml, body] = /^---\r?\n([\s\S]*?)^---\r?\n([\s\S]*)/m.exec(arquivo) ?? []
    return indiceDosGuias([{ id, body, data: parse(yaml) }])
  }))

  return Response.json(indices.flat())
}

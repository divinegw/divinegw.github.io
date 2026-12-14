import { CardCatalogo } from "@/components/divine/CardCatalogo"
import type { ItemCatalogo } from "@/conteudo/catalogo"

export function CatalogoGuias({ itens, slugsTrilha = [], capaCompactaNoCelular }: {
  itens: readonly ItemCatalogo[]
  slugsTrilha?: readonly string[]
  capaCompactaNoCelular?: boolean
}) {
  return (
    <>
      <ul id="lista-guias" role="list" tabIndex={-1} className="grid scroll-mt-24 gap-3 min-[720px]:grid-cols-2 min-[900px]:grid-cols-3 min-[900px]:gap-4">
        {itens.map((item) => {
          const naTrilha = slugsTrilha.includes(item.slug)
          return (
            <CardCatalogo
              key={item.slug}
              item={item}
              id={naTrilha ? undefined : `slide-${item.slug}`}
              idTitulo={`${naTrilha ? "catalogo" : "card"}-${item.slug}`}
              capaCompactaNoCelular={capaCompactaNoCelular}
            />
          )
        })}
      </ul>
      <div className="mt-3 flex justify-end">
        <a href="#inicio" className="inline-flex min-h-11 items-center gap-2 text-small text-muted-foreground hover:text-foreground hover:underline">Voltar ao topo <span aria-hidden="true">↑</span></a>
      </div>
    </>
  )
}

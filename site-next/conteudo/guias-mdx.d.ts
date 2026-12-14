declare module "*.mdx" {
  import type { MDXContent } from "mdx/types";
  import type { TaxonomiaMdx } from "@/conteudo/taxonomia";

  interface ItemSumario {
    id: string;
    text: string;
    subs: ItemSumario[];
  }

  export const guia: {
    title: string;
    description: string;
    taxonomia: TaxonomiaMdx;
    arte: string;
    foco: string;
    autores: string[];
    toc: ItemSumario[];
    busca: import("../lib/busca").EntradaBusca[];
  };
  export const chamadaProximoGuia: string;

  const Conteudo: MDXContent;
  export default Conteudo;
}

import manifesto from "./gerado/imagens-guias.json";

interface ImagemGuia {
  src: string;
  width: number;
  height: number;
  srcSet?: string;
}

const imagens: Record<string, ImagemGuia> = manifesto.imagens;
const icones: Record<string, string | undefined> = manifesto.icones;

export function imagemGuia(caminho: string): ImagemGuia {
  const chave = caminho.replace(/^\.\.\/\.\.\/assets\/guias\//, "");
  const imagem = imagens[chave];
  if (!imagem) throw new Error(`Imagem do guia não encontrada: ${caminho}`);
  return imagem;
}

export function iconeGuia(nome: string): string | undefined {
  return icones[nome];
}

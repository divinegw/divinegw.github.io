import { GuiaLayout } from "@/components/guia";
import { metadadosPortal, viewportDivine } from "@/conteudo/metadados";
import { SITE } from "@/conteudo/site";
import Conteudo, { guia } from "../../../../site-astro/src/content/guias/raids.mdx";
import "../leitura.css";

const caminho = "/guias/raids.html";
const imagem = { url: "/assets/og/raids.jpg", width: 1200, height: 630, type: "image/jpeg", alt: `Arte do ${guia.title}` };
const tituloSocial = `${guia.title} · ${SITE.nome}`;
const meta = metadadosPortal(caminho, guia.title, guia.description);

export const metadata = {
  ...meta,
  openGraph: { ...meta.openGraph, title: tituloSocial, images: [imagem] },
  twitter: { ...meta.twitter, title: tituloSocial, images: [imagem] },
};
export const viewport = viewportDivine;

export default function Raids() {
  return <GuiaLayout slug="raids" guia={guia} Mdx={Conteudo} leitura atalhoSumario creditosVideos favoritos={{ rotulo: "Raids favoritas" }} />;
}

import { hrefPagina } from "@/components/divine/navegacao";
import { GuiaLayout } from "@/components/guia";
import { metadadosPortal, viewportDivine } from "@/conteudo/metadados";
import { SITE } from "@/conteudo/site";
import Conteudo, { chamadaProximoGuia, guia } from "../../../../site-astro/src/content/guias/fractals.mdx";
import "../leitura.css";
import "./fractals.css";

const caminho = "/guias/fractals.html";
const descricaoHero = "Entenda tiers, Agony, recompensas e Challenge Modes sem se perder, da primeira Fractal até as mais difíceis.";
const imagem = { url: "/assets/og/fractals.jpg", width: 1200, height: 630, type: "image/jpeg", alt: `Arte do ${guia.title}` };
const tituloSocial = `${guia.title} · ${SITE.nome}`;
const meta = metadadosPortal(caminho, guia.title, guia.description);

export const metadata = {
  ...meta,
  openGraph: { ...meta.openGraph, title: tituloSocial, images: [imagem] },
  twitter: { ...meta.twitter, title: tituloSocial, images: [imagem] },
};
export const viewport = viewportDivine;

export default function Fractals() {
  return (
    <GuiaLayout
      slug="fractals"
      guia={{ ...guia, description: descricaoHero }}
      Mdx={Conteudo}
      leitura
      atalhoSumario
      seguinte={{ href: hrefPagina("/guias/raids.html"), nome: "Raids", texto: chamadaProximoGuia }}
      creditosVideos
      favoritos={{ rotulo: "Fractals favoritas" }}
    />
  );
}

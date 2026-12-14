import { GuiaLayout } from "@/components/guia";
import { metadadosPortal, viewportDivine } from "@/conteudo/metadados";
import { SITE } from "@/conteudo/site";
import Conteudo, { guia } from "../../../../site-astro/src/content/guias/dungeons.mdx";
import "../leitura.css";

const meta = metadadosPortal("/guias/dungeons.html", guia.title, guia.description);
const imagem = { url: "/assets/og/dungeons.jpg", width: 1200, height: 630, type: "image/jpeg", alt: `Arte do ${guia.title}` };
const tituloSocial = `${guia.title} · ${SITE.nome}`;
export const metadata = { ...meta, openGraph: { ...meta.openGraph, title: tituloSocial, images: [imagem] }, twitter: { ...meta.twitter, title: tituloSocial, images: [imagem] } };
export const viewport = viewportDivine;
export default function Dungeons() { return <GuiaLayout slug="dungeons" guia={guia} Mdx={Conteudo} leitura atalhoSumario creditosVideos favoritos={{ rotulo: "Dungeons favoritas" }} />; }

import { guia } from "../../../../site-astro/src/content/guias/cursores.mdx";

export const dynamic = "force-static";

export function GET() {
  return Response.json(guia.busca);
}

import { indiceFractals } from "@/conteudo/indice-fractals";

export const dynamic = "force-static";

// A junção reúne os fragmentos do Next e os resultados dos guias do Astro.
export async function GET() {
  return Response.json(await indiceFractals());
}

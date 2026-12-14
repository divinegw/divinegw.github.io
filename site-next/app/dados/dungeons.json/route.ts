import { indiceDungeons } from "@/conteudo/indice-dungeons";
export const dynamic = "force-static";
export function GET() { return Response.json(indiceDungeons); }

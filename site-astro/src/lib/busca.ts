// Índice da busca da página inicial (e da 404), montado na build a partir do texto dos guias.
// Entra o que dá para achar pelo nome e tem âncora: capítulos (##), títulos de card (### / ####),
// Wings, Dungeons, Encontros, bosses e sites (Recurso). O boss e o site levam para a âncora do bloco onde estão.
// Saída: /busca.json (src/pages/busca.json.ts), baixado só quando alguém usa a busca.
import { getCollection } from 'astro:content';
import { GUIAS, GUIAS_NEXT } from '../site';
import { indiceDosGuias, type Resultado } from './indice-guias';

export async function indiceBusca(): Promise<Resultado[]> {
  const guias = await getCollection('guias', ({ id }) => !GUIAS_NEXT.has(id));
  const ordem = GUIAS.map((g) => g.guia);
  guias.sort((a, b) => ordem.indexOf(a.id) - ordem.indexOf(b.id));
  return indiceDosGuias(guias);
}

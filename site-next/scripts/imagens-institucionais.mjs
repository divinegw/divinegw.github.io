// Produz os WebP usados pelo HTML estático antes do Next iniciar ou exportar.
import { mkdir, readdir, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { ARTES } from '../conteudo/galeria.ts';
import { ultimaNovidade } from '../../site-astro/src/novidades.ts';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const astro = join(raiz, '..', 'site-astro', 'src', 'assets');
const originais = join(raiz, 'conteudo', 'imagens-galeria');
const destino = join(raiz, 'public', 'assets', 'institucional');
const modificado = (await stat(fileURLToPath(import.meta.url))).mtimeMs;
const largurasCapa = [640, 1024, 1600];

async function webps(origem, nome, larguras) {
  const base = join(destino, nome);
  await mkdir(dirname(base), { recursive: true });
  const data = Math.max(modificado, (await stat(origem)).mtimeMs);
  for (const largura of larguras) {
    const arquivo = `${base}-${largura}.webp`;
    const atual = await stat(arquivo).catch(() => null);
    if (!atual || atual.mtimeMs < data) {
      await sharp(origem).resize({ width: largura }).webp({ quality: 80 }).toFile(arquivo);
    }
  }
}

await webps(join(originais, 'raids-wing-3-stronghold-xera.jpg'), 'galeria', largurasCapa);
await webps(join(astro, 'guias', 'recursos-uteis', 'arte.jpg'), 'creditos', largurasCapa);
if (ultimaNovidade.arte) {
  await webps(join(astro, 'guias', ultimaNovidade.arte), 'novidades', largurasCapa);
}
if (ultimaNovidade.icone) {
  const { icone } = ultimaNovidade;
  const pasta = join(astro, 'icones');
  const arquivo = (await readdir(pasta)).find((nome) => ['png', 'webp', 'jpg'].some((ext) => nome === `${icone}.${ext}`));
  if (!arquivo) throw new Error(`Novidades: ícone "${icone}" não encontrado em ${pasta}`);
  await webps(join(pasta, arquivo), `icones/${icone}`, [44]);
}
for (const { arquivo } of ARTES) {
  await webps(join(originais, `${arquivo}.jpg`), `galeria/${arquivo}`, [380, 760, 1200, 2400]);
}
console.log(`Imagens institucionais prontas (${ARTES.length} artes na Galeria).`);

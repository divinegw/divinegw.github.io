// Testes automáticos do site gerado (dist/): confere o contrato de URLs e âncoras, sobe um servidor local e roda
//   contrato.mjs  nenhuma URL ou âncora do contrato.json some (links do Discord)
//   qa_audit.cjs  contraste, rolagem horizontal, alvos de toque, títulos, imagens, erros, banners
//   qa_inicio_busca.cjs  navegação, busca e recuperação de links na home e na página 404
//   qa_institucional.cjs  aviso, Galeria, download e SEO do site combinado
//   qa_fractals.cjs  chegada por âncora, mídia, controles do guia e alerta de JavaScript
//   qa_toc.cjs    clique em cada item do "Neste guia", fim da página e volta ao topo
// Uso: gere as duas builds e junte as rotas antes de rodar npm run qa (ver .github/workflows/site.yml).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(HERE, '..', '..', 'dist');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
const srv = http.createServer((req, res) => {
  let f = path.join(DIST, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(DIST + path.sep) || !fs.existsSync(f)) {
    res.writeHead(404, { 'Content-Type': TIPOS['.html'] }).end(fs.readFileSync(path.join(DIST, '404.html')));
    return;
  }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}`;

let falhou = false;
// Contrato de URLs e âncoras (links do Discord): roda antes de tudo, sem navegador
console.log('\n== contrato.mjs');
{
  const r = spawnSync(process.execPath, [path.join(HERE, 'contrato.mjs')], { stdio: 'inherit' });
  if (r.status !== 0) falhou = true;
}
const roda = (script, arg) => new Promise((ok) => {
  console.log(`\n== ${script}`);
  const proc = spawn(process.execPath, [path.join(HERE, script), arg], { stdio: 'inherit' });
  proc.once('error', (error) => { console.error(error); falhou = true; ok(); });
  proc.once('exit', (code) => { if (code !== 0) falhou = true; ok(); });
});
await roda('qa_audit.cjs', url);
await roda('qa_inicio_busca.cjs', url);
await roda('qa_institucional.cjs', url);
await roda('qa_fractals.cjs', url);
await roda('qa_toc.cjs', url);
srv.close();
process.exit(falhou ? 1 : 0);

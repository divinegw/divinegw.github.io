import { basename } from 'node:path';
import { valueToEstree } from 'estree-util-value-to-estree';
import rehypeDivine, { slug } from '../../site-astro/src/rehype-divine.mjs';
import { GUIAS } from '../../site-astro/src/site.ts';

const texto = (node) => node.type === 'text' ? node.value : (node.children ?? []).map(texto).join('');
const attr = (node, nome) => node.attributes?.find((a) => a.name === nome)?.value;

function indiceGuia(tree, { title, toc }, id, nome) {
  const base = `/guias/${id}.html`;
  const resultados = [{ t: title, g: nome, c: '', h: base }];
  const vistos = new Set();
  const rotulos = new Map(toc.map((cap) => [cap.id, cap.text]));
  const indexarTexto = id === 'fractals' || id === 'raids';
  let capitulo = '';
  let secaoAtual;

  function add(t, id, c = capitulo) {
    if (!t || !id) return;
    const h = `${base}#${id}`;
    const chave = `${h}:${t}`;
    if (vistos.has(chave)) return;
    vistos.add(chave);
    const entrada = { t, g: nome, c, h };
    resultados.push(entrada);
    return entrada;
  }

  function visita(node, encontro) {
    if (node.type === 'element' && /^h[234]$/.test(node.tagName)) {
      const id = node.properties.id;
      if (node.tagName === 'h2') {
        capitulo = rotulos.get(id) ?? texto(node);
        secaoAtual = add(capitulo, id, '');
      } else {
        secaoAtual = add(texto(node), id);
      }
    }
    if (node.type === 'mdxJsxFlowElement') {
      if (node.name === 'Recurso') {
        add(attr(node, 'nome'), attr(node, 'id'));
      } else if (node.name === 'Wing' || node.name === 'Dungeon') {
        encontro = { id: attr(node, 'id'), nome: attr(node, 'nome') };
        secaoAtual = add(encontro.nome, encontro.id);
      } else if (node.name === 'Boss' && encontro) {
        add(attr(node, 'nome'), encontro.id, encontro.nome);
        if (indexarTexto && node.children?.length) {
          const chefe = attr(node, 'nome');
          secaoAtual = add(`O que muda no CM de ${chefe}`, `cm-${slug(chefe)}`, encontro.nome);
        }
      }
    }
    const paragrafo = node.type === 'element' &&
      (node.tagName === 'p' || (node.tagName === 'li' && !node.children.some((filho) => filho.tagName === 'p')));
    const item = node.type === 'mdxJsxFlowElement' && node.name === 'Item';
    if (indexarTexto && secaoAtual && (paragrafo || item)) {
      const trecho = texto(node).replace(/\s+/g, ' ').trim();
      if (trecho) secaoAtual.b = [secaoAtual.b, trecho].filter(Boolean).join(' ');
    }
    for (const filho of node.children ?? []) visita(filho, encontro);
  }

  visita(tree);
  return resultados;
}

function normalizaClassesHtml(node) {
  if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
    // O mesmo MDX usa class no Astro e className nos elementos HTML do React.
    if (/^[a-z][a-z0-9]*$/.test(node.name ?? '')) {
      const classe = node.attributes?.find((atributo) => atributo.name === 'class');
      if (classe) classe.name = 'className';
    }
  }
  for (const filho of node.children ?? []) normalizaClassesHtml(filho);
}

export default function rehypeGuia() {
  const transforma = rehypeDivine();
  return (tree, file) => {
    transforma(tree, file);
    normalizaClassesHtml(tree);
    const id = basename(file.path, '.mdx');
    const { title, description, taxonomia, arte, foco, autores, toc } = file.data.astro.frontmatter;
    const frontmatter = { title, description, taxonomia, arte, foco, autores, toc };
    const nome = GUIAS.find((guia) => guia.guia === id)?.nome ?? frontmatter.title;
    const guia = { ...frontmatter, busca: indiceGuia(tree, frontmatter, id, nome) };

    tree.children.unshift({
      type: 'mdxjsEsm',
      value: '',
      data: {
        estree: {
          type: 'Program',
          sourceType: 'module',
          body: [{
            type: 'ExportNamedDeclaration',
            specifiers: [],
            source: null,
            declaration: {
              type: 'VariableDeclaration',
              kind: 'const',
              declarations: [{ type: 'VariableDeclarator', id: { type: 'Identifier', name: 'guia' }, init: valueToEstree(guia) }],
            },
          }],
        },
      },
    });
  };
}

import { parse } from 'yaml';
import { problemasTaxonomia } from '../conteudo/taxonomia.ts';

export function lerFrontmatterGuia(yaml) {
  const dados = yaml && parse(yaml);
  const texto = (valor) => typeof valor === 'string' && valor.trim().length > 0;
  const registro = (valor) => valor && typeof valor === 'object' && !Array.isArray(valor);
  if (!registro(dados) || ![dados.title, dados.description, dados.arte].every(texto)) {
    throw new Error('O frontmatter do guia precisa de title, description e arte.');
  }
  const [problema] = problemasTaxonomia(dados.taxonomia, 'mdx');
  if (problema) {
    const campo = problema.campo ? `taxonomia.${problema.campo}` : 'taxonomia';
    throw new Error(`${campo}: ${problema.mensagem}`);
  }
  if (dados.foco !== undefined && !texto(dados.foco)) throw new Error('foco deve ser texto.');
  const autores = typeof dados.autor === 'string' ? [dados.autor] : (dados.autor ?? []);
  if (!Array.isArray(autores) || !autores.every(texto)) throw new Error('autor deve conter nomes.');
  if (dados.sumario !== undefined && (!registro(dados.sumario) || !Object.values(dados.sumario).every(texto))) {
    throw new Error('sumario deve associar IDs a textos não vazios.');
  }

  return {
    title: dados.title,
    description: dados.description,
    taxonomia: dados.taxonomia,
    arte: dados.arte,
    foco: dados.foco ?? '50% 40%',
    autores,
    sumario: dados.sumario ?? {},
    slug: dados.slug,
  };
}

// O parser do Next não preenche file.data.astro, usado pelo plugin dos guias.
export default function remarkGuia() {
  return (tree, file) => {
    const cabecalho = tree.children.find((node) => node.type === 'yaml');
    try {
      file.data.astro = { frontmatter: lerFrontmatterGuia(cabecalho?.value) };
    } catch (erro) {
      file.fail(erro.message, cabecalho);
    }
    tree.children = tree.children.filter((node) => node !== cabecalho);
  };
}

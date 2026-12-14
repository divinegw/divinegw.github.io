export const valoresTaxonomia = {
  jogo: ['gw2', 'gw3', null],
  categoria: ['endgame', 'fractals', 'raids', 'dungeons', 'recursos', 'site'],
  tipo: ['guia', 'ferramenta', 'novidade'],
  nivel: ['iniciante', 'intermediario', 'avancado', 'todos', null],
} as const;

export type CampoClassificado = keyof typeof valoresTaxonomia;

export type TaxonomiaConteudo = {
  [Campo in CampoClassificado]: (typeof valoresTaxonomia)[Campo][number];
} & { revisadoEm: string };

export type TaxonomiaMdx = TaxonomiaConteudo & { tipo: 'guia' | 'ferramenta' };

export const rotulosTaxonomia: { [Campo in CampoClassificado]: Record<NonNullable<TaxonomiaConteudo[Campo]>, string> } = {
  jogo: { gw2: 'Guild Wars 2', gw3: 'Guild Wars 3' },
  categoria: {
    endgame: 'Endgame', fractals: 'Fractals', raids: 'Raids',
    dungeons: 'Dungeons', recursos: 'Recursos', site: 'Site',
  },
  tipo: { guia: 'Guia', ferramenta: 'Ferramenta', novidade: 'Novidade' },
  nivel: { iniciante: 'Iniciante', intermediario: 'Intermediário', avancado: 'Avançado', todos: 'Todos os níveis' },
};

export function rotuloRevisao(data: TaxonomiaConteudo['revisadoEm']) {
  if (data.length === 7) {
    return new Intl.DateTimeFormat('pt-BR', {
      month: 'short', year: 'numeric', timeZone: 'UTC',
    }).formatToParts(new Date(`${data}-01T00:00:00Z`))
      .filter(({ type }) => type === 'month' || type === 'year')
      .map(({ value }) => value).join(' ');
  }

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short', timeZone: 'UTC',
  }).format(new Date(`${data}T00:00:00Z`));
}

export function rotuloMesRevisao(data: TaxonomiaConteudo['revisadoEm']) {
  const [ano, mes] = data.split('-');
  const nome = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' })
    .format(new Date(`${ano}-${mes}-01T00:00:00Z`)).replace('.', '').toUpperCase();
  return `${nome} ${ano}`;
}

type Problema = { campo?: keyof TaxonomiaConteudo; mensagem: string };

function dataValida(valor: unknown): boolean {
  if (typeof valor !== 'string' || !/^(?!0000)\d{4}-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?$/.test(valor)) {
    return false;
  }
  const dia = valor.length === 7 ? `${valor}-01` : valor;
  const data = new Date(`${dia}T00:00:00Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === dia;
}

export function problemasTaxonomia(valor: unknown, origem?: 'mdx' | 'novidade'): Problema[] {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) {
    return [{ mensagem: 'Informe um bloco taxonomia com jogo, categoria, tipo, nivel e revisadoEm.' }];
  }

  const dados = valor as Record<string, unknown>;
  const problemas: Problema[] = [];

  for (const campo of Object.keys(valoresTaxonomia) as CampoClassificado[]) {
    const permitidos = valoresTaxonomia[campo];
    if (!permitidos.some((opcao) => opcao === dados[campo])) {
      problemas.push({ campo, mensagem: `Valores aceitos: ${permitidos.map(String).join(', ')}.` });
    }
  }
  if (!dataValida(dados.revisadoEm)) {
    problemas.push({ campo: 'revisadoEm', mensagem: 'Informe uma data válida em AAAA-MM-DD ou AAAA-MM.' });
  }
  if (problemas.length) return problemas;

  const { jogo, categoria, tipo, nivel } = dados as TaxonomiaConteudo;
  if (origem === 'mdx' && tipo === 'novidade') {
    problemas.push({ campo: 'tipo', mensagem: 'Na coleção de guias, use guia ou ferramenta. Cadastre novidades em src/novidades.ts.' });
  }
  if (origem === 'novidade' && tipo !== 'novidade') {
    problemas.push({ campo: 'tipo', mensagem: 'Em Novidades, use novidade.' });
  }
  if (categoria === 'site' && (jogo !== null || tipo === 'guia')) {
    problemas.push({ campo: 'categoria', mensagem: 'Use site para ferramentas ou novidades gerais, com jogo: null.' });
  }
  if (categoria !== 'site' && jogo === null) {
    problemas.push({ campo: 'jogo', mensagem: 'Informe o jogo em conteúdos de uma categoria de jogo.' });
  }
  if (tipo === 'guia' && nivel === null) {
    problemas.push({ campo: 'nivel', mensagem: 'Informe o nível de leitura do guia.' });
  }
  if (tipo !== 'guia' && nivel !== null) {
    problemas.push({ campo: 'nivel', mensagem: 'Use null em ferramentas e novidades.' });
  }
  return problemas;
}

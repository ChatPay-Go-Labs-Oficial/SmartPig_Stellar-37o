/**
 * Estados e municípios do Brasil, da lista oficial do IBGE (API de
 * localidades, servicodados.ibge.gov.br/api/v1/localidades), baixada em
 * 04/12/2026: 27 UFs e 5.571 municípios. Os municípios ficam em
 * br-cities.json, por UF e em ordem alfabética.
 *
 * Para atualizar: baixar /localidades/municipios?view=nivelado, agrupar
 * "municipio-nome" por "UF-sigla" e ordenar com Intl.Collator('pt-BR').
 */

export interface BrState {
  /** Sigla, duas letras. */
  uf: string;
  name: string;
  /**
   * Artigo do nome em português: "do Acre", "da Bahia". Sem ele, o nome vai
   * sem artigo: "de Minas Gerais". Segue a forma que o governo de cada estado
   * usa ("Governo de Mato Grosso").
   */
  article?: 'male' | 'female';
}

/** As 27 UFs, em ordem alfabética do nome. */
export const BR_STATES: readonly BrState[] = [
  { uf: 'AC', name: 'Acre', article: 'male' },
  { uf: 'AL', name: 'Alagoas' },
  { uf: 'AP', name: 'Amapá', article: 'male' },
  { uf: 'AM', name: 'Amazonas', article: 'male' },
  { uf: 'BA', name: 'Bahia', article: 'female' },
  { uf: 'CE', name: 'Ceará', article: 'male' },
  { uf: 'DF', name: 'Distrito Federal', article: 'male' },
  { uf: 'ES', name: 'Espírito Santo', article: 'male' },
  { uf: 'GO', name: 'Goiás' },
  { uf: 'MA', name: 'Maranhão', article: 'male' },
  { uf: 'MT', name: 'Mato Grosso' },
  { uf: 'MS', name: 'Mato Grosso do Sul' },
  { uf: 'MG', name: 'Minas Gerais' },
  { uf: 'PA', name: 'Pará', article: 'male' },
  { uf: 'PB', name: 'Paraíba', article: 'female' },
  { uf: 'PR', name: 'Paraná', article: 'male' },
  { uf: 'PE', name: 'Pernambuco' },
  { uf: 'PI', name: 'Piauí', article: 'male' },
  { uf: 'RJ', name: 'Rio de Janeiro', article: 'male' },
  { uf: 'RN', name: 'Rio Grande do Norte', article: 'male' },
  { uf: 'RS', name: 'Rio Grande do Sul', article: 'male' },
  { uf: 'RO', name: 'Rondônia' },
  { uf: 'RR', name: 'Roraima' },
  { uf: 'SC', name: 'Santa Catarina' },
  { uf: 'SP', name: 'São Paulo' },
  { uf: 'SE', name: 'Sergipe' },
  { uf: 'TO', name: 'Tocantins', article: 'male' },
];

/** O estado pela sigla. */
export function findState(uf: string): BrState | undefined {
  return BR_STATES.find((state) => state.uf === uf);
}

type CitiesByUf = Record<string, readonly string[]>;
let citiesByUf: CitiesByUf | null = null;

/** Municípios da UF, em ordem alfabética. Vazio para sigla desconhecida. */
export function citiesOf(uf: string): readonly string[] {
  // Lido na primeira vez que a lista de cidades abre, não na abertura do app.
  citiesByUf ??= require('./br-cities.json') as CitiesByUf;
  return citiesByUf[uf] ?? [];
}

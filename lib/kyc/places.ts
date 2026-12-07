import { BR_STATES } from '@/lib/kyc/br-places';
import type { KycCountry } from '@/lib/kyc/country';

/**
 * Estados e cidades do endereço, por país, sempre escolhidos numa lista (40m,
 * 40n; México e Argentina, 40q a 40v).
 *
 * - Brasil: lista do IBGE (br-places.ts e br-cities.json).
 * - México: municípios do Catálogo Único de Claves Geoestadísticas do INEGI
 *   (gaia.inegi.org.mx/wscatgeo/v2/mgem/{estado}), baixado em 06/12/2026: 32
 *   estados e 2.476 municípios, em mx-cities.json.
 * - Argentina: localidades do Georef (apis.datos.gob.ar/georef/api/v2.0/
 *   localidades), baixado em 06/12/2026: 24 províncias e 3.818 localidades, em
 *   ar-cities.json. A Cidade Autônoma de Buenos Aires é uma cidade só (no Georef
 *   ela vem dividida em bairros, que aqui são o campo Bairro).
 * - Colômbia: municípios da DIVIPOLA do DANE (datos.gov.co, conjunto
 *   gdxc-w37w, atualizado em 24/01/2025), baixado em 06/12/2026: 32
 *   departamentos e Bogotá, D.C., com 1.122 municípios, em co-cities.json. O
 *   DANE escreve em maiúsculas; a lista vem com maiúscula só no começo das
 *   palavras ("San José de Cúcuta").
 *
 * As cidades ficam por estado, sem nome repetido, em ordem alfabética. O
 * código do estado é o da ISO 3166-2, sem o país: a sigla no Brasil ("SP"), o
 * código no México ("CMX"), a letra na Argentina ("C") e o código na Colômbia
 * ("ANT", "DC"). É o que vai para a BlindPay, como a sigla já ia.
 *
 * Para atualizar México, Argentina e Colômbia: baixar de novo, agrupar o nome
 * da cidade pelo código ISO do estado, tirar os repetidos e ordenar sem
 * acento.
 */

export interface PlaceState {
  /** Código ISO 3166-2, sem o país. */
  code: string;
  /** Nome na lista. */
  name: string;
  /** Forma curta no campo do endereço: "MG", "CDMX", "CABA". */
  short: string;
  /** Outros nomes que a busca encontra: o oficial, quando a lista usa o comum. */
  alias?: string;
  /** Artigo do nome em português (só o Brasil): "do Acre", "da Bahia". */
  article?: 'male' | 'female';
}

/** Os 32 estados do México. A forma curta é a abreviatura do INEGI. */
const MX_STATES: readonly PlaceState[] = [
  { code: 'AGU', name: 'Aguascalientes', short: 'Ags.' },
  { code: 'BCN', name: 'Baja California', short: 'BC' },
  { code: 'BCS', name: 'Baja California Sur', short: 'BCS' },
  { code: 'CAM', name: 'Campeche', short: 'Camp.' },
  { code: 'CHP', name: 'Chiapas', short: 'Chis.' },
  { code: 'CHH', name: 'Chihuahua', short: 'Chih.' },
  { code: 'CMX', name: 'Ciudad de México', short: 'CDMX' },
  { code: 'COA', name: 'Coahuila', short: 'Coah.', alias: 'Coahuila de Zaragoza' },
  { code: 'COL', name: 'Colima', short: 'Col.' },
  { code: 'DUR', name: 'Durango', short: 'Dgo.' },
  { code: 'MEX', name: 'Estado de México', short: 'Mex.' },
  { code: 'GUA', name: 'Guanajuato', short: 'Gto.' },
  { code: 'GRO', name: 'Guerrero', short: 'Gro.' },
  { code: 'HID', name: 'Hidalgo', short: 'Hgo.' },
  { code: 'JAL', name: 'Jalisco', short: 'Jal.' },
  { code: 'MIC', name: 'Michoacán', short: 'Mich.', alias: 'Michoacán de Ocampo' },
  { code: 'MOR', name: 'Morelos', short: 'Mor.' },
  { code: 'NAY', name: 'Nayarit', short: 'Nay.' },
  { code: 'NLE', name: 'Nuevo León', short: 'NL' },
  { code: 'OAX', name: 'Oaxaca', short: 'Oax.' },
  { code: 'PUE', name: 'Puebla', short: 'Pue.' },
  { code: 'QUE', name: 'Querétaro', short: 'Qro.' },
  { code: 'ROO', name: 'Quintana Roo', short: 'Q. Roo' },
  { code: 'SLP', name: 'San Luis Potosí', short: 'SLP' },
  { code: 'SIN', name: 'Sinaloa', short: 'Sin.' },
  { code: 'SON', name: 'Sonora', short: 'Son.' },
  { code: 'TAB', name: 'Tabasco', short: 'Tab.' },
  { code: 'TAM', name: 'Tamaulipas', short: 'Tamps.' },
  { code: 'TLA', name: 'Tlaxcala', short: 'Tlax.' },
  { code: 'VER', name: 'Veracruz', short: 'Ver.', alias: 'Veracruz de Ignacio de la Llave' },
  { code: 'YUC', name: 'Yucatán', short: 'Yuc.' },
  { code: 'ZAC', name: 'Zacatecas', short: 'Zac.' },
];

/**
 * As 24 províncias da Argentina (23 e a capital). Não há abreviatura de uso
 * geral: o campo mostra o nome, menos o "CABA" da capital.
 */
const AR_STATES: readonly PlaceState[] = [
  { code: 'B', name: 'Buenos Aires', short: 'Buenos Aires' },
  { code: 'K', name: 'Catamarca', short: 'Catamarca' },
  { code: 'H', name: 'Chaco', short: 'Chaco' },
  { code: 'U', name: 'Chubut', short: 'Chubut' },
  { code: 'C', name: 'Ciudad Autónoma de Buenos Aires', short: 'CABA', alias: 'CABA Capital Federal' },
  { code: 'X', name: 'Córdoba', short: 'Córdoba' },
  { code: 'W', name: 'Corrientes', short: 'Corrientes' },
  { code: 'E', name: 'Entre Ríos', short: 'Entre Ríos' },
  { code: 'P', name: 'Formosa', short: 'Formosa' },
  { code: 'Y', name: 'Jujuy', short: 'Jujuy' },
  { code: 'L', name: 'La Pampa', short: 'La Pampa' },
  { code: 'F', name: 'La Rioja', short: 'La Rioja' },
  { code: 'M', name: 'Mendoza', short: 'Mendoza' },
  { code: 'N', name: 'Misiones', short: 'Misiones' },
  { code: 'Q', name: 'Neuquén', short: 'Neuquén' },
  { code: 'R', name: 'Río Negro', short: 'Río Negro' },
  { code: 'A', name: 'Salta', short: 'Salta' },
  { code: 'J', name: 'San Juan', short: 'San Juan' },
  { code: 'D', name: 'San Luis', short: 'San Luis' },
  { code: 'Z', name: 'Santa Cruz', short: 'Santa Cruz' },
  { code: 'S', name: 'Santa Fe', short: 'Santa Fe' },
  { code: 'G', name: 'Santiago del Estero', short: 'Santiago del Estero' },
  {
    code: 'V',
    name: 'Tierra del Fuego',
    short: 'Tierra del Fuego',
    alias: 'Antártida e Islas del Atlántico Sur',
  },
  { code: 'T', name: 'Tucumán', short: 'Tucumán' },
];

/**
 * Os 32 departamentos da Colômbia e Bogotá, D.C. O campo mostra o nome, menos
 * o de Bogotá e o do arquipélago, longos demais.
 */
const CO_STATES: readonly PlaceState[] = [
  { code: 'AMA', name: 'Amazonas', short: 'Amazonas' },
  { code: 'ANT', name: 'Antioquia', short: 'Antioquia' },
  { code: 'ARA', name: 'Arauca', short: 'Arauca' },
  {
    code: 'SAP',
    name: 'Archipiélago de San Andrés, Providencia y Santa Catalina',
    short: 'San Andrés',
  },
  { code: 'ATL', name: 'Atlántico', short: 'Atlántico' },
  { code: 'DC', name: 'Bogotá, D.C.', short: 'Bogotá', alias: 'Distrito Capital' },
  { code: 'BOL', name: 'Bolívar', short: 'Bolívar' },
  { code: 'BOY', name: 'Boyacá', short: 'Boyacá' },
  { code: 'CAL', name: 'Caldas', short: 'Caldas' },
  { code: 'CAQ', name: 'Caquetá', short: 'Caquetá' },
  { code: 'CAS', name: 'Casanare', short: 'Casanare' },
  { code: 'CAU', name: 'Cauca', short: 'Cauca' },
  { code: 'CES', name: 'Cesar', short: 'Cesar' },
  { code: 'CHO', name: 'Chocó', short: 'Chocó' },
  { code: 'COR', name: 'Córdoba', short: 'Córdoba' },
  { code: 'CUN', name: 'Cundinamarca', short: 'Cundinamarca' },
  { code: 'GUA', name: 'Guainía', short: 'Guainía' },
  { code: 'GUV', name: 'Guaviare', short: 'Guaviare' },
  { code: 'HUI', name: 'Huila', short: 'Huila' },
  { code: 'LAG', name: 'La Guajira', short: 'La Guajira' },
  { code: 'MAG', name: 'Magdalena', short: 'Magdalena' },
  { code: 'MET', name: 'Meta', short: 'Meta' },
  { code: 'NAR', name: 'Nariño', short: 'Nariño' },
  { code: 'NSA', name: 'Norte de Santander', short: 'Norte de Santander' },
  { code: 'PUT', name: 'Putumayo', short: 'Putumayo' },
  { code: 'QUI', name: 'Quindío', short: 'Quindío' },
  { code: 'RIS', name: 'Risaralda', short: 'Risaralda' },
  { code: 'SAN', name: 'Santander', short: 'Santander' },
  { code: 'SUC', name: 'Sucre', short: 'Sucre' },
  { code: 'TOL', name: 'Tolima', short: 'Tolima' },
  { code: 'VAC', name: 'Valle del Cauca', short: 'Valle del Cauca' },
  { code: 'VAU', name: 'Vaupés', short: 'Vaupés' },
  { code: 'VID', name: 'Vichada', short: 'Vichada' },
];

const BR_PLACE_STATES: readonly PlaceState[] = BR_STATES.map((state) => ({
  code: state.uf,
  name: state.name,
  short: state.uf,
  article: state.article,
}));

const STATES: Record<KycCountry, readonly PlaceState[]> = {
  BR: BR_PLACE_STATES,
  MX: MX_STATES,
  AR: AR_STATES,
  CO: CO_STATES,
};

/** Estados do país, em ordem alfabética do nome. */
export function statesOf(country: KycCountry): readonly PlaceState[] {
  return STATES[country];
}

/** O estado pelo código. */
export function findPlaceState(country: KycCountry, code: string): PlaceState | undefined {
  return STATES[country].find((state) => state.code === code);
}

type CitiesByState = Record<string, readonly string[]>;
const cities: Partial<Record<KycCountry, CitiesByState>> = {};

// Lidas na primeira vez que a lista de cidades abre, não na abertura do app.
function loadCities(country: KycCountry): CitiesByState {
  switch (country) {
    case 'BR':
      return require('./br-cities.json') as CitiesByState;
    case 'MX':
      return require('./mx-cities.json') as CitiesByState;
    case 'AR':
      return require('./ar-cities.json') as CitiesByState;
    case 'CO':
      return require('./co-cities.json') as CitiesByState;
  }
}

/** Cidades do estado, em ordem alfabética. Vazio para código desconhecido. */
export function citiesOf(country: KycCountry, code: string): readonly string[] {
  cities[country] ??= loadCities(country);
  return cities[country][code] ?? [];
}

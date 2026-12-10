import type { ExtraStepOccupation } from '@/lib/api/ramp';
import { foldForSearch, type SearchableOption } from '@/lib/kyc/option-search';

/**
 * As profissões do passo extra do México (Figma 52e). O parceiro manda 167,
 * em inglês, no formato "CATEGORIA - PROFISSÃO", cada uma com um código. A
 * tradução fica aqui, pelo código: [português, espanhol]. Um código novo, sem
 * tradução, aparece como veio, em inglês.
 *
 * A tela mostra só a profissão; a categoria entra na busca ("construção"
 * acha os pintores, os vidraceiros e os arquitetos).
 */
type Pair = readonly [pt: string, es: string];

const CATEGORIES: Record<string, Pair> = {
  'AGRICULTURE AND FORESTRY': ['Agricultura e silvicultura', 'Agricultura y silvicultura'],
  LIVESTOCK: ['Pecuária', 'Ganadería'],
  'FISHING AND AQUACULTURE': ['Pesca e aquicultura', 'Pesca y acuicultura'],
  'MINING, EXTRACTION AND SUPPLY': ['Mineração, extração e abastecimento', 'Minería, extracción y abastecimiento'],
  CONSTRUCTION: ['Construção', 'Construcción'],
  MECHANICS: ['Mecânica', 'Mecánica'],
  ELECTRICITY: ['Eletricidade', 'Electricidad'],
  ELECTRONICS: ['Eletrônica', 'Electrónica'],
  'INFORMATION TECHNOLOGY': ['Tecnologia da informação', 'Tecnologías de la información'],
  TELECOMMUNICATIONS: ['Telecomunicações', 'Telecomunicaciones'],
  'INDUSTRIAL PROCESSES': ['Processos industriais', 'Procesos industriales'],
  'NON-METALLIC MINERALS': ['Minerais não metálicos', 'Minerales no metálicos'],
  METALS: ['Metais', 'Metales'],
  'FOOD AND BEVERAGES': ['Alimentos e bebidas', 'Alimentos y bebidas'],
  'TEXTILES AND APPAREL': ['Têxteis e vestuário', 'Textiles y prendas de vestir'],
  'WOOD, PAPER, AND LEATHER': ['Madeira, papel e couro', 'Madera, papel y cuero'],
  'CHEMICAL PRODUCTS': ['Produtos químicos', 'Productos químicos'],
  'METAL, RUBBER AND PLASTIC PRODUCTS': ['Produtos de metal, borracha e plástico', 'Productos de metal, hule y plástico'],
  'ELECTRICAL AND ELECTRONIC PRODUCTS': ['Produtos elétricos e eletrônicos', 'Productos eléctricos y electrónicos'],
  'PRINTED PRODUCTS': ['Produtos impressos', 'Productos impresos'],
  'RAIL TRANSPORT': ['Transporte ferroviário', 'Transporte ferroviario'],
  'LAND TRANSPORT': ['Transporte terrestre', 'Transporte terrestre'],
  'AIR TRANSPORT': ['Transporte aéreo', 'Transporte aéreo'],
  'MARITIME AND RIVER TRANSPORT': ['Transporte marítimo e fluvial', 'Transporte marítimo y fluvial'],
  COMMERCE: ['Comércio', 'Comercio'],
  'FOOD AND LODGING': ['Alimentação e hospedagem', 'Alimentos y hospedaje'],
  TOURISM: ['Turismo', 'Turismo'],
  'SPORTS AND RECREATION': ['Esportes e recreação', 'Deportes y recreación'],
  'PERSONAL SERVICES': ['Serviços pessoais', 'Servicios personales'],
  'REPAIR OF HOUSEHOLD AND PERSONAL ITEMS': ['Conserto de artigos domésticos e pessoais', 'Reparación de artículos domésticos y personales'],
  CLEANING: ['Limpeza', 'Limpieza'],
  'POSTAL AND COURIER SERVICE': ['Correios e entregas', 'Servicio postal y de mensajería'],
  'STOCK EXCHANGE, BANKING AND INSURANCE': ['Bolsa, bancos e seguros', 'Bolsa, banca y seguros'],
  ADMINISTRATION: ['Administração', 'Administración'],
  'LEGAL SERVICES': ['Serviços jurídicos', 'Servicios legales'],
  'MEDICAL SERVICES': ['Saúde', 'Salud'],
  INSPECTION: ['Fiscalização', 'Inspección'],
  'SOCIAL SECURITY': ['Assistência social', 'Seguridad social'],
  'PROTECTION OF PROPERTY AND/OR PERSONS': ['Proteção de bens e pessoas', 'Protección de bienes y personas'],
  'RADIO, FILM, TELEVISION AND THEATER': ['Rádio, cinema, televisão e teatro', 'Radio, cine, televisión y teatro'],
  'ARTISTIC PERFORMANCE': ['Artes', 'Artes y espectáculos'],
  'LINGUISTIC TRANSLATION AND INTERPRETATION': ['Tradução e interpretação', 'Traducción e interpretación'],
  'ADVERTISING, PROPAGANDA AND PUBLIC RELATIONS': ['Publicidade e relações públicas', 'Publicidad y relaciones públicas'],
  RESEARCH: ['Pesquisa', 'Investigación'],
  TEACHING: ['Ensino', 'Docencia'],
  'CULTURAL OUTREACH': ['Difusão cultural', 'Difusión cultural'],
  'OTHER OCCUPATIONS': ['Outras ocupações', 'Otras ocupaciones'],
  'PUBLIC SECTOR': ['Setor público', 'Sector público'],
  'INTERNATIONAL AND EXTRATERRITORIAL ORGANIZATIONS': ['Organismos internacionais', 'Organismos internacionales'],
};

const OCCUPATIONS: Record<string, Pair> = {
  '1000000': ['Não se aplica', 'No aplica'],
  '1110100': ['Gerentes ou trabalhadores agrícolas', 'Gerentes o trabajadores agrícolas'],
  '1110400': ['Gerentes ou trabalhadores de silvicultura e florestas', 'Gerentes o trabajadores de silvicultura y forestales'],
  '1220100': ['Apicultores', 'Apicultores'],
  '1220200': ['Gerentes, criadores ou supervisores de aves e gado', 'Gerentes, criadores o supervisores avícolas y ganaderos'],
  '1330200': ['Pescadores e trabalhadores na criação de espécies marinhas', 'Pescadores y trabajadores en la cría y cultivo de especies marinas'],
  '2130100': ['Técnicos em geologia e mineração', 'Técnicos geológicos y mineros'],
  '2140100': ['Engenheiros, operadores ou auxiliares de extração e refino de minérios', 'Ingenieros, operadores o auxiliares en extracción y refinación minera'],
  '2210100': ['Auxiliares de perfuração de poços de petróleo e gás natural', 'Auxiliares en perforación de pozos de petróleo y gas natural'],
  '2240200': ['Engenheiros de petróleo', 'Ingenieros petroleros'],
  '2420100': ['Operadores de usinas ou sistemas de energia elétrica', 'Operadores de plantas o sistemas de energía eléctrica'],
  '2420200': ['Operadores de máquinas a vapor', 'Operadores de máquinas de vapor'],
  '2530100': ['Gerentes, supervisores ou operadores de tratamento e abastecimento de água', 'Gerentes, supervisores u operadores de tratamiento y suministro de agua'],
  '3130100': ['Decoradores de interiores', 'Decoradores de interiores'],
  '3130300': ['Engenheiros, técnicos e operadores da construção', 'Ingenieros, técnicos y operadores de la construcción'],
  '3310300': ['Instaladores de pré-fabricados em edificações', 'Instaladores de productos prefabricados en edificios'],
  '3310400': ['Pintores de obras', 'Pintores de obra'],
  '3310600': ['Vidraceiros', 'Vidrieros'],
  '3410200': ['Trabalhadores de manutenção de vias', 'Reparadores de vías de comunicación'],
  '3420100': ['Encanadores e instaladores de tubulações', 'Plomeros e instaladores de tuberías'],
  '3420200': ['Arquitetos', 'Arquitectos'],
  '4130300': ['Mecânicos de equipamentos pesados', 'Mecánicos de equipo pesado'],
  '4130500': ['Engenheiros ou mecânicos de instalação de máquinas industriais', 'Ingenieros o mecánicos en instalación de maquinaria industrial'],
  '4131000': ['Engenheiros ou técnicos em mecânica de veículos terrestres, aéreos e aquáticos', 'Ingenieros o técnicos en mecánica de vehículos terrestres, aéreos y acuáticos'],
  '4230200': ['Engenheiros ou técnicos eletricistas', 'Ingenieros o técnicos electricistas'],
  '4230500': ['Técnicos em refrigeração, ar-condicionado e aquecimento', 'Técnicos en refrigeración, aire acondicionado y calefacción'],
  '4330100': ['Mecânicos de instrumentos industriais', 'Mecánicos de instrumentos industriales'],
  '4330200': ['Engenheiros ou técnicos em eletrônica', 'Ingenieros o técnicos en electrónica'],
  '4430200': ['Engenheiros ou técnicos em programação', 'Ingenieros o técnicos en programación informática'],
  '4440100': ['Profissionais ou técnicos em sistemas de informação e dados', 'Profesionistas o técnicos en sistemas de información y procesamiento de datos'],
  '4530200': ['Engenheiros, instaladores e reparadores de equipamentos de telecomunicações', 'Ingenieros, instaladores y reparadores de equipos de telecomunicaciones'],
  '4530500': ['Operadores de telégrafo e de rádio', 'Telegrafistas y radiooperadores'],
  '4630100': ['Engenheiros ou técnicos industriais e de produção', 'Ingenieros o técnicos industriales y de producción'],
  '4640300': ['Engenheiros metalúrgicos e de materiais', 'Ingenieros metalúrgicos y de materiales'],
  '5110100': ['Operadores ou trabalhadores de vidro e concreto', 'Operadores o trabajadores de vidrio y concreto'],
  '5121300': ['Operadores de máquinas de beneficiamento de minerais não metálicos', 'Operadores de máquinas de procesamiento de minerales no metálicos'],
  '5210100': ['Supervisores ou operadores de processamento e fundição de metais', 'Supervisores u operadores de procesamiento y fundición de metales'],
  '5310700': ['Trabalhadores na produção de alimentos, bebidas e tabaco', 'Trabajadores en la elaboración de alimentos, bebidas y tabaco'],
  '5410100': ['Trabalhadores na produção de tecidos, roupas e calçados', 'Trabajadores en la elaboración de textiles, prendas de vestir y calzado'],
  '5420700': ['Trabalhadores em conserto de roupas e calçados', 'Trabajadores en reparación de prendas de vestir y calzado'],
  '5510100': ['Trabalhadores na fabricação de móveis e produtos de madeira ou couro', 'Trabajadores en la fabricación de muebles y productos de madera o cuero'],
  '5610200': ['Trabalhadores na fabricação de produtos químicos e farmacêuticos', 'Trabajadores en la fabricación de productos químicos y farmoquímicos'],
  '5710200': ['Trabalhadores na fabricação de produtos de metal, borracha e plástico', 'Trabajadores en la fabricación de productos de metal, hule y plástico'],
  '5720800': ['Montadores e acabadores de produtos plásticos', 'Ensambladores y acabadores de productos de plástico'],
  '5720900': ['Ferramenteiros e matrizeiros', 'Matriceros y troqueladores'],
  '5721000': ['Ferreiros e forjadores', 'Herreros y forjadores'],
  '5721100': ['Joalheiros e ourives', 'Joyeros y orfebres'],
  '5722900': ['Soldadores e oxicortadores', 'Soldadores y oxicortadores'],
  '5730600': ['Trabalhadores em montagem de veículos e de peças de metal, borracha ou plástico', 'Trabajadores en ensamble de vehículos y de piezas de metal, hule o plástico'],
  '5731100': ['Supervisores na fabricação de artigos esportivos, brinquedos e similares', 'Supervisores en la fabricación de artículos deportivos, juguetes y similares'],
  '5810200': ['Trabalhadores na fabricação de produtos elétricos e eletrônicos', 'Trabajadores en la fabricación de productos eléctricos y electrónicos'],
  '5910400': ['Trabalhadores na produção de impressos', 'Trabajadores en la elaboración de productos impresos'],
  '6120100': ['Condutores e operadores de metrô e VLT', 'Conductores y operadores de metro y tren ligero'],
  '6120200': ['Ferroviários', 'Trabajadores ferroviarios'],
  '6220100': ['Motoristas de transporte de carga ou de entregas', 'Conductores de transporte de carga o de reparto'],
  '6330100': ['Coordenadores e supervisores de serviços de transporte aéreo', 'Coordinadores y supervisores de servicios de transporte aéreo'],
  '6330200': ['Despachantes de voo e especialistas em serviços aéreos', 'Despachadores de vuelo y especialistas en servicios aéreos'],
  '6330400': ['Supervisores de sistemas de comunicação para navegação aérea', 'Supervisores de sistemas de comunicación para la navegación aérea'],
  '6330500': ['Pilotos de aviação e instrutores de voo', 'Pilotos aviadores e instructores de vuelo'],
  '6330600': ['Comissários de bordo', 'Sobrecargos'],
  '6420100': ['Operadores de embarcações', 'Operadores de embarcaciones'],
  '6430100': ['Chefes e controladores de tráfego marítimo', 'Jefes y controladores de tráfico marítimo'],
  '6430300': ['Práticos, capitães de porto e oficiais de convés', 'Pilotos, capitanes de puerto y oficiales de cubierta'],
  '7110200': ['Frentistas', 'Despachadores de gasolinera'],
  '7110300': ['Empacotadores de mercadorias', 'Empacadores de mercancías'],
  '7110500': ['Vendedores de bilhetes', 'Vendedores de boletos'],
  '7110600': ['Vendedores ambulantes', 'Vendedores ambulantes'],
  '7120100': ['Operadores de caixa', 'Cajeros'],
  '7130200': ['Vendedores por telefone ou televisão', 'Vendedores por teléfono o televisión'],
  '7130400': ['Vendedores especializados', 'Vendedores especializados'],
  '7140100': ['Gerentes ou supervisores de estabelecimentos comerciais', 'Gerentes o supervisores de establecimientos comerciales'],
  '7140200': ['Gerentes ou funcionários de vendas', 'Gerentes o empleados de ventas'],
  '7210100': ['Trabalhadores em serviços de alimentos e bebidas', 'Trabajadores en servicios de alimentos y bebidas'],
  '7230200': ['Chefes de cozinha, restaurante ou bar', 'Jefes de cocina, restaurante o bar'],
  '7240200': ['Trabalhadores em serviços de hospedagem', 'Trabajadores en servicios de hospedaje'],
  '7330200': ['Coordenadores de operações de agências de viagem', 'Coordinadores de operaciones de agencias de viajes'],
  '7330300': ['Guias de turismo ou ecoturismo', 'Guías de turistas o de ecoturismo'],
  '7430100': ['Animadores de recreação', 'Animadores recreativos'],
  '7430200': ['Atletas, treinadores ou instrutores de esportes', 'Deportistas, entrenadores o instructores deportivos'],
  '7430400': ['Árbitros, juízes e oficiais esportivos', 'Árbitros, jueces y oficiales deportivos'],
  '7530100': ['Cabeleireiros, esteticistas e massagistas', 'Estilistas, cosmetólogos y masajistas'],
  '7540100': ['Trabalhadores de serviços funerários ou de cemitérios', 'Trabajadores en servicios funerarios o de panteones'],
  '7620100': ['Chaveiros', 'Cerrajeros'],
  '7620200': ['Reparadores de artigos de borracha', 'Reparadores de artículos de hule'],
  '7630100': ['Relojoeiros', 'Relojeros'],
  '7630200': ['Reparadores de eletrodomésticos', 'Reparadores de aparatos electrodomésticos'],
  '7720100': ['Trabalhadores de limpeza e serviços domésticos', 'Trabajadores de limpieza y servicio doméstico'],
  '7720200': ['Trabalhadores de lavanderia e tinturaria', 'Trabajadores de tintorerías y lavanderías'],
  '7720300': ['Dedetizadores', 'Fumigadores de plagas'],
  '7810200': ['Funcionários de serviços de entrega', 'Empleados de servicios de mensajería'],
  '8120100': ['Gerentes ou trabalhadores de serviços e produtos financeiros', 'Gerentes o trabajadores de servicios y productos financieros'],
  '8130500': ['Avaliadores', 'Valuadores'],
  '8140100': ['Agentes de valores, promotores e corretores de investimentos', 'Agentes de valores, promotores y corredores de inversiones'],
  '8210100': ['Trabalhadores de arquivo e almoxarifado', 'Trabajadores de archivo y almacén'],
  '8220400': ['Digitadores e telefonistas', 'Capturistas de datos y operadores telefónicos'],
  '8220600': ['Pagadores e cobradores', 'Pagadores y cobradores'],
  '8230300': ['Diretores, gerentes e funcionários de compras, finanças, RH e administração', 'Directores, gerentes y empleados de compras, finanzas, recursos humanos y administración'],
  '8240100': ['Assistentes administrativos', 'Asistentes administrativos'],
  '8240200': ['Contadores e auditores', 'Contadores y auditores'],
  '8240600': ['Diretores, gerentes e funcionários de produção', 'Directores, gerentes y empleados de producción'],
  '8240700': ['Diretores, gerentes e funcionários de serviços de transporte', 'Directores, gerentes y empleados de servicios de transporte'],
  '8250100': ['Consultores', 'Consultores'],
  '8250200': ['Diretores, gerentes e funcionários de marketing', 'Directores, gerentes y empleados de mercadotecnia'],
  '8250800': ['Diretores, gerentes e funcionários administrativos', 'Directores, gerentes y empleados administrativos'],
  '8340100': ['Advogados e assessores jurídicos', 'Abogados y asesores legales'],
  '8340300': ['Tabeliães e corretores públicos', 'Notarios y corredores públicos'],
  '9120700': ['Enfermeiros ou paramédicos', 'Enfermeros o paramédicos'],
  '9130300': ['Dietistas e nutricionistas', 'Dietistas y nutriólogos'],
  '9131200': ['Técnicos de laboratório clínico', 'Técnicos de laboratorio médico'],
  '9140200': ['Diretores de instituições de saúde', 'Directores de instituciones de salud'],
  '9140400': ['Farmacêuticos', 'Farmacéuticos'],
  '9140500': ['Fisioterapeutas e quiropraxistas', 'Fisioterapeutas y quiroprácticos'],
  '9140700': ['Médicos especialistas', 'Médicos especialistas'],
  '9140800': ['Médicos clínicos gerais e de família', 'Médicos generales y familiares'],
  '9230100': ['Fiscais de saúde ambiental, saneamento e segurança do trabalho', 'Inspectores de salud ambiental, saneamiento y seguridad laboral'],
  '9230200': ['Fiscais de transporte de cargas e passageiros', 'Inspectores de transporte de carga y pasajeros'],
  '9230300': ['Fiscais de tributos e preços', 'Inspectores fiscales y de precios'],
  '9230400': ['Fiscais sanitários de carnes, pescados e produtos agrícolas', 'Inspectores sanitarios de carne, pescado y productos agrícolas'],
  '9330100': ['Orientadores profissionais', 'Orientadores laborales'],
  '9330300': ['Trabalhadores de serviços sociais e comunitários', 'Trabajadores de servicios sociales y comunitarios'],
  '9420100': ['Bombeiros', 'Bomberos'],
  '9420300': ['Vigilantes e seguranças', 'Vigilantes y guardias de seguridad'],
  '9430100': ['Detetives particulares', 'Detectives privados'],
  '1014010': ['Designers gráficos', 'Diseñadores gráficos'],
  '1014030': ['Editores, jornalistas, repórteres e escritores', 'Editores, periodistas, reporteros y redactores'],
  '1023010': ['Assistentes ou operadores de produção de cinema, rádio e TV', 'Asistentes u operadores de producción de cine, radio y televisión'],
  '1023070': ['Locutores, comentaristas e cronistas de rádio e TV', 'Locutores, comentaristas y cronistas de radio y televisión'],
  '1024020': ['Produtores e diretores de cinema, TV e teatro', 'Productores y directores de cine, televisión y teatro'],
  '1033010': ['Atores, dançarinos, músicos e escritores', 'Actores, bailarines, músicos y escritores'],
  '1033020': ['Artesãos', 'Artesanos'],
  '1033040': ['Fotógrafos', 'Fotógrafos'],
  '1034010': ['Artistas plásticos', 'Artistas plásticos'],
  '1044010': ['Intérpretes ou tradutores', 'Intérpretes o traductores'],
  '1052010': ['Modelos e recepcionistas de eventos', 'Modelos y edecanes promocionales'],
  '1054010': ['Diretores, gerentes e funcionários de publicidade', 'Directores, gerentes y empleados de publicidad'],
  '1112010': ['Pesquisadores de campo e codificadores', 'Encuestadores y codificadores'],
  '1113010': ['Assistentes de pesquisa', 'Asistentes de investigación'],
  '1113020': ['Químicos ou técnicos em química', 'Químicos o técnicos en química'],
  '1114010': ['Biólogos e cientistas afins', 'Biólogos y científicos afines'],
  '1114020': ['Economistas e cientistas políticos (sem cargo público)', 'Economistas y politólogos (no servidores públicos)'],
  '1114030': ['Físicos e astrônomos', 'Físicos y astrónomos'],
  '1114040': ['Geólogos, geoquímicos, geofísicos e geógrafos', 'Geólogos, geoquímicos, geofísicos y geógrafos'],
  '1114050': ['Pesquisadores e consultores de mercado', 'Investigadores y consultores de mercado'],
  '1114060': ['Matemáticos, estatísticos e atuários', 'Matemáticos, estadísticos y actuarios'],
  '1114070': ['Meteorologistas', 'Meteorólogos'],
  '1114090': ['Sociólogos, antropólogos e historiadores', 'Sociólogos, antropólogos e historiadores'],
  '1123020': ['Treinadores e instrutores', 'Capacitadores e instructores'],
  '1124070': ['Professores', 'Profesores o maestros'],
  '1125010': ['Diretores gerais de educação', 'Directores generales de educación'],
  '1133010': ['Promotores de difusão cultural', 'Promotores de difusión cultural'],
  '1134010': ['Trabalhadores de bibliotecas, arquivos, museus e galerias', 'Trabajadores de bibliotecas, archivos, museos y galerías'],
  '1135010': ['Estudante ou menor sem ocupação', 'Estudiante o menor sin ocupación'],
  '1135080': ['Proprietário, acionista ou sócio', 'Propietario, accionista o socio'],
  '1135020': ['Desempregado', 'Desempleado'],
  '1135030': ['Aposentado ou pensionista', 'Jubilado o pensionado'],
  '1135050': ['Do lar', 'Dedicado al hogar'],
  '1135060': ['Ministros religiosos (padre, pastor, freira etc.)', 'Ministros de culto (sacerdote, pastor, religiosa, etc.)'],
  '1135070': ['Despachante aduaneiro', 'Agente aduanal'],
  '1136010': ['Servidor do Poder Executivo federal', 'Empleado del Poder Ejecutivo federal'],
  '1136020': ['Servidor do Poder Executivo estadual ou da Cidade do México', 'Empleado del Poder Ejecutivo estatal o de la Ciudad de México'],
  '1136030': ['Servidor do Poder Executivo municipal ou da alcaldía', 'Empleado del Poder Ejecutivo municipal o de alcaldía'],
  '1136040': ['Servidor do Poder Judiciário federal', 'Empleado del Poder Judicial federal'],
  '1136070': ['Servidor do Poder Judiciário estadual ou da Cidade do México', 'Empleado del Poder Judicial estatal o de la Ciudad de México'],
  '1136050': ['Servidor do Poder Legislativo federal', 'Empleado del Poder Legislativo federal'],
  '1136060': ['Servidor do Poder Legislativo estadual ou da Cidade do México', 'Empleado del Poder Legislativo estatal o de la Ciudad de México'],
  '1136090': ['Exército, Marinha e Força Aérea', 'Ejército, Armada y Fuerza Aérea'],
  '1136080': ['Funcionários de organismos internacionais e extraterritoriais', 'Empleados de organismos internacionales y extraterritoriales'],
};

/** O código de "Não se aplica": vai para o fim da lista. */
const NOT_APPLICABLE = '1000000';

function pick(pair: Pair, language: string): string {
  return language.startsWith('es') ? pair[1] : pair[0];
}

/** "CONSTRUCTION - PAINTERS" → ["CONSTRUCTION", "PAINTERS"]. */
function splitLabel(label: string): [category: string, title: string] {
  const at = label.indexOf(' - ');
  return at < 0 ? ['', label.trim()] : [label.slice(0, at).trim(), label.slice(at + 3).trim()];
}

/** Só a primeira letra em maiúscula: o nome em inglês de um código novo. */
function sentenceCase(text: string): string {
  const lower = text.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

/** O nome da profissão no idioma do app; sem tradução, o que o parceiro mandou. */
export function occupationName(occupation: ExtraStepOccupation, language: string): string {
  const known = OCCUPATIONS[occupation.code];
  if (known) return pick(known, language);
  return sentenceCase(splitLabel(occupation.label)[1]);
}

/** As opções da lista com busca (52e), em ordem alfabética, com "Não se aplica" no fim. */
export function occupationOptions(
  occupations: readonly ExtraStepOccupation[],
  language: string,
): SearchableOption[] {
  const collator = new Intl.Collator(language.startsWith('es') ? 'es' : 'pt-BR');
  return occupations
    .map((occupation) => {
      const label = occupationName(occupation, language);
      const [category] = splitLabel(occupation.label);
      const categoryName = CATEGORIES[category] ? pick(CATEGORIES[category], language) : category;
      return {
        key: occupation.code,
        label,
        search: foldForSearch(`${label} ${categoryName} ${occupation.label}`),
      };
    })
    .sort((a, b) => {
      if (a.key === NOT_APPLICABLE) return 1;
      if (b.key === NOT_APPLICABLE) return -1;
      return collator.compare(a.label, b.label);
    });
}

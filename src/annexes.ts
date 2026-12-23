/** The types of company in the annexes of the Portuguese law (RJC), in its order. Pick from this list, a word like "health" isn't enough. */
export interface AnnexType {
  id: string;
  label: string;
  /** undefined: named in the EU directive or in article 3 only, not in a Portuguese annex. */
  annex: 'I' | 'II' | undefined;
  rjc: string;
  nis2: string;
  /** Portuguese text from the RJC, or English from NIS2 where the RJC has nothing. */
  quote: string;
  /** What has to be in Portugal: any establishment, the customers, or the main establishment. */
  where: 'established' | 'servesPortugal' | 'mainInPortugal';
  special?: 'telecom' | 'any size, essential' | 'any size' | 'domain registration' | 'EU only';
  finance?: true;
}

type Row = [id: string, label: string, quote: string, more?: Partial<AnnexType>];

const section = (annex: 'I' | 'II', rjc: string, rows: Row[], nis2 = rjc): AnnexType[] =>
  rows.map(([id, label, quote, more]) => ({ id, label, quote, annex, rjc: `RJC Annex ${annex} ${rjc}`, nis2: `NIS2 Annex ${annex} ${nis2}`, where: 'established', ...more }));

const main = { where: 'mainInPortugal' } as const;
const telecom = { where: 'servesPortugal', special: 'telecom' } as const;

export const TYPES: AnnexType[] = [
  ...section('I', '1(a)', [
    ['electricity-supply', 'sells electricity', 'que exercem a atividade de «comercialização»'],
    ['electricity-distribution', 'runs an electricity distribution network', 'Operadores da rede de distribuição na aceção do ponto 29'],
    ['electricity-transmission', 'runs an electricity transmission network', 'Operadores da rede de transporte na aceção do ponto 35'],
    ['electricity-production', 'produces electricity', 'Produtores na aceção do artigo 2.º, ponto 38'],
    ['electricity-market', 'runs an electricity market', 'Operadores nomeados do mercado da eletricidade'],
    ['electricity-services', 'aggregation, demand response or energy storage on the electricity market', 'que prestam serviços de agregação, resposta da procura ou armazenamento'],
    ['charging-points', 'runs charging points for electric vehicles', 'Os operadores de um ponto de carregamento'],
  ]),
  ...section('I', '1(b)', [['district-heating', 'runs district heating or cooling', 'temas de arrefecimento urbano na aceção do ponto 19']]),
  ...section('I', '1(c)', [
    ['oil-pipelines', 'runs oil pipelines', 'Operadores de oleodutos de petróleo'],
    ['oil-facilities', 'produces, refines, treats, stores or transports oil', 'Operadores de instalações de produção, refinamento e tratamento, armazenamento e transporte de petróleo'],
    ['oil-stocks', 'central stockholding entity for oil', 'Entidades centrais de armazenagem'],
  ]),
  ...section('I', '1(d)', [
    ['gas-supply', 'sells gas', 'Empresas de comercialização na aceção do ponto 8'],
    ['gas-distribution', 'runs a gas distribution network', 'Operadores da rede de distribuição na aceção do ponto 6'],
    ['gas-transmission', 'runs a gas transmission network', 'Operadores da rede de transporte na aceção do ponto 4'],
    ['gas-storage', 'runs gas storage', 'Operadores do sistema de armazenamento'],
    ['lng', 'runs an LNG system', 'Operadores da rede de GNL'],
    ['natural-gas', 'natural gas company (production, transport, purchase, storage)', 'Empresas de gás natural na aceção do ponto 1'],
    ['gas-refining', 'refines or treats natural gas', 'Operadores de instalações de refinamento e tratamento de gás natural'],
  ]),
  ...section('I', '1(e)', [['hydrogen', 'produces, stores or transports hydrogen', 'Operadores de produção, armazenamento e transporte de hidrogénio']]),
  ...section('I', '2(a)', [
    ['airline', 'commercial airline', 'Transportadoras aéreas na aceção do ponto 4'],
    ['airport', 'runs an airport or facilities inside one', 'Entidades gestoras aeroportuárias'],
    ['air-traffic-control', 'air traffic control', 'que prestam serviços de controlo de tráfego aéreo (CTA)'],
  ]),
  ...section('I', '2(b)', [
    ['rail-infrastructure', 'runs railway infrastructure', 'Gestores de infraestrutura na aceção do ponto 2'],
    ['rail-company', 'railway company, or runs its service facilities', 'Empresas ferroviárias na aceção do ponto 1'],
  ]),
  ...section('I', '2(c)', [
    ['shipping', 'carries passengers or freight by sea, coast or inland water', 'Companhias de transporte por vias navegáveis interiores'],
    ['port', 'runs a port, or works and equipment inside one', 'Entidades gestoras dos portos na aceção do ponto 1'],
    ['vessel-traffic', 'vessel traffic services', 'Operadores de serviços de tráfego marítimo'],
  ]),
  ...section('I', '2(d)', [
    ['road-traffic-control', 'road authority that controls traffic', 'Autoridades rodoviárias na aceção do ponto 12'],
    ['intelligent-transport', 'runs intelligent transport systems for roads', 'Operadores de sistemas de transporte inteligentes na aceção'],
  ]),
  ...section('I', '3', [['bank', 'bank or other credit institution', 'Instituições de crédito, tal como definidas no ponto 1', { finance: true }]]),
  ...section('I', '4', [
    ['trading-venue', 'runs a trading venue', 'Operadores de plataformas de negociação', { finance: true }],
    ['central-counterparty', 'central counterparty', 'Contrapartes centrais (CCP)', { finance: true }],
  ]),
  ...section('I', '5', [
    ['healthcare', 'provides healthcare (hospital, clinic, dentist, physiotherapist, pharmacy)', 'Prestadores de cuidados de saúde'],
    ['eu-reference-laboratory', 'EU reference laboratory', 'Laboratórios de referência da UE'],
    ['medicine-research', 'research and development of medicines', 'Entidades que realizam atividades de investigação e desenvolvimento de medicamentos'],
    ['medicine-maker', 'makes medicines or basic pharmaceutical products', 'Entities manufacturing basic pharmaceutical products and pharmaceutical preparations', { annex: undefined, rjc: 'not in the RJC annexes', special: 'EU only' }],
    ['critical-device-maker', 'makes medical devices on the EU list for health emergencies', 'Entities manufacturing medical devices considered to be critical during a public health emergency', { annex: undefined, rjc: 'left out by RJC Annex II 5(a)', special: 'EU only' }],
  ]),
  ...section('I', '6', [['drinking-water', 'supplies drinking water (not if it\'s only a side activity)', 'Fornecedores e distribuidores de água destinada ao consumo humano']]),
  ...section('I', '7', [['waste-water', 'collects or treats waste water (not if it\'s only a side activity)', 'Empresas que recolhem, eliminam ou tratam águas residuais']]),
  ...section('I', '8', [
    ['internet-exchange', 'internet exchange point', 'Fornecedores de pontos de troca de tráfego'],
    ['dns', 'DNS service for others (not root name servers)', 'Prestadores de serviços de DNS', { ...main, special: 'any size, essential' }],
    ['top-level-domains', 'registry of a top-level domain, such as .pt', 'Registos de nomes de TLD', { ...main, special: 'any size, essential' }],
    ['cloud', 'cloud computing service', 'Prestadores de serviços de computação em nuvem', main],
    ['data-centre', 'data centre service', 'Prestadores de serviços de centro de dados', main],
    ['content-delivery', 'content delivery network', 'Fornecedores de redes de distribuição de conteúdos', main],
    ['trust-qualified', 'trust service with qualified status (signatures, seals, certificates)', 'Prestadores de serviços de confiança', { special: 'any size, essential' }],
    ['trust', 'trust service without qualified status', 'Prestadores de serviços de confiança', { special: 'any size' }],
    ['telecom-network', 'public electronic communications network', 'Fornecedores de redes públicas de comunicações eletrónicas', telecom],
    ['telecom-service', 'electronic communications service for the public (internet, phone, messaging)', 'Prestadores de serviços de comunicações eletrónicas acessíveis ao público', telecom],
  ]),
  ...section('I', '9', [
    ['managed-it', 'runs or maintains IT for other companies', 'Prestadores de serviços geridos', main],
    ['managed-security', 'runs IT security for other companies', 'Prestadores de serviços de segurança geridos', main],
  ]),
  ...section('I', '10', [['space', 'runs ground infrastructure for space services', 'Operadores de infraestruturas terrestres']], '11'),
  ...section('II', '1', [['post', 'postal or courier service', 'Prestadores de serviços postais']]),
  ...section('II', '2', [['waste', 'waste management as its main activity', 'Empresas que realizam a gestão de resíduos']]),
  ...section('II', '3', [['chemicals', 'makes or distributes chemicals, or makes articles from them', 'Empresas que realizam a produção de substâncias e a distribuição de substâncias ou misturas']]),
  ...section('II', '4', [['food', 'food wholesale, or industrial food production or processing (not shops or restaurants)', 'que se dedicam à distribuição por grosso e à produção e transformação industriais']]),
  ...section('II', '5(a)', [['medical-devices', 'makes medical devices or in vitro diagnostics (not those on the EU list for health emergencies)', 'Entidades que fabricam dispositivos médicos na aceção do ponto 1']]),
  ...section('II', '5(b)', [['electronics', 'makes computers, electronics or optical products (NACE 26)', 'referidas na divisão 26 da secção C da NACE Rev. 2']]),
  ...section('II', '5(c)', [['electrical', 'makes electrical equipment (NACE 27)', 'referidas na divisão 27 da secção C da NACE Rev. 2']]),
  ...section('II', '5(d)', [['machinery', 'makes machinery (NACE 28)', 'referidas na divisão 28 da secção C da NACE Rev. 2']]),
  ...section('II', '5(e)', [['vehicles', 'makes motor vehicles or trailers (NACE 29)', 'referidas na divisão 29 da secção C da NACE Rev. 2']]),
  ...section('II', '5(f)', [['other-transport', 'makes ships, trains, aircraft or other transport equipment (NACE 30)', 'referidas na divisão 30 da secção C da NACE Rev. 2']]),
  ...section('II', '6', [
    ['marketplace', 'online marketplace where others sell', 'Prestadores de serviço de mercados em linha', main],
    ['search-engine', 'online search engine', 'Prestadores de serviço de motores de pesquisa em linha', main],
    ['social-network', 'social network', 'Prestadores de serviço de plataformas de serviços de redes sociais', main],
  ]),
  ...section('II', '7', [['research', 'research organisation', 'Organismos de investigação']]),
  { id: 'domain-registration', label: 'registers domain names for customers', annex: undefined, rjc: 'RJC 3(2)(a)(iii)', nis2: 'NIS2 2(4)', quote: 'prestador de serviços de registo de nomes de domínio', where: 'mainInPortugal', special: 'domain registration' },
];

export const typeOf = (id: string) => TYPES.find(t => t.id === id);

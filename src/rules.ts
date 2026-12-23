/** Where a quote can be looked up. test/quotes.test.ts does that for every one of them. */
export type Source = 'NIS2' | 'EAA' | 'SIZE' | 'RJC' | 'DL82' | 'RGCO';

export interface Rule {
  /** What it says, in plain words. */
  text: string;
  /** The Portuguese article, or the EU one where Portugal has none. */
  law: string;
  eu?: string;
  quotes: [Source, string][];
}

export const RULES = {
  oneYear: {
    text: 'Counted from one year. A line crossed in one year only changes nothing, it takes two in a row',
    law: 'Recommendation 2003/361/EC, Annex 4(2)',
    quotes: [['SIZE', 'unless those ceilings are exceeded over two consecutive accounting periods']],
  },
  twoYears: {
    text: 'The two years are on different sides of a size line. The status from before still counts, and that takes older accounts',
    law: 'Recommendation 2003/361/EC, Annex 4(2)',
    quotes: [['SIZE', 'this will not result in the loss or acquisition of the status of medium-sized, small or microenterprise']],
  },
  nis2Size: {
    text: 'A type in the annexes, and of medium size or bigger',
    law: 'RJC 3(1), Annex III 2',
    eu: 'NIS2 2(1)',
    quotes: [
      ['RJC', 'Sejam qualificadas como médias empresas nos termos do artigo 2.º do anexo iii'],
      ['NIS2', 'which qualify as medium-sized enterprises under Article 2 of the Annex to Recommendation 2003/361/EC, or exceed the ceilings'],
      ['RJC', 'empregam menos de 250 pessoas e cujo volume de negócios anual não excede 50 milhões de euros ou cujo balanço total anual não excede 43 milhões de euros'],
      ['RJC', 'menos de 50 pessoas e cujo volume de negócios anual ou balanço total anual não excede 10 milhões de euros'],
      ['SIZE', 'employs fewer than 50 persons and whose annual turnover and/or annual balance sheet total does not exceed EUR 10 million'],
    ],
  },
  nis2AnySize: {
    text: 'Communications networks and services, trust services, DNS and top-level domains are in whatever their size',
    law: 'RJC 3(2)(a)',
    eu: 'NIS2 2(2)(a)',
    quotes: [
      ['RJC', 'Fornecedor de redes públicas de comunicações eletrónicas ou prestador de serviços de comunicações eletrónicas acessíveis ao público'],
      ['RJC', 'Prestador de serviços de confiança;'],
      ['NIS2', 'top-level domain name registries and domain name system service providers'],
    ],
  },
  nis2Domains: {
    text: 'Domain name registration is in whatever its size',
    law: 'RJC 3(2)(a)(iii)',
    eu: 'NIS2 2(4)',
    quotes: [
      ['RJC', 'Registo de nomes de domínio de topo, prestador de serviços de registo de nomes de domínio'],
      ['NIS2', 'Regardless of their size, this Directive applies to entities providing domain name registration services'],
    ],
  },
  nis2Critical: {
    text: 'Identified as a critical entity, so in whatever its size or type',
    law: 'RJC 3(5)',
    eu: 'NIS2 2(3)',
    quotes: [
      ['RJC', 'sejam identificadas como entidades críticas nos termos do disposto da Diretiva (UE) 2022/2557'],
      ['NIS2', 'this Directive applies to entities identified as critical entities under Directive (EU) 2022/2557'],
    ],
  },
  nis2Told: {
    text: 'A type in the annexes, and an authority has classed it. That counts whatever the size',
    law: 'RJC 3(2)(b) to (e)',
    eu: 'NIS2 2(2)(b) to (e)',
    quotes: [
      ['RJC', 'independentemente da sua natureza e dimensão'],
      ['NIS2', 'the entity is critical because of its specific importance at national or regional level'],
    ],
  },
  nis2OnlyProvider: {
    text: 'A type in the annexes, and the only one with a service that critical activities depend on. That counts whatever the size',
    law: 'RJC 3(2)(b)',
    eu: 'NIS2 2(2)(b)',
    quotes: [
      ['RJC', 'único prestador de um serviço que é essencial para a manutenção de atividades sociais ou económicas críticas'],
      ['NIS2', 'the entity is the sole provider in a Member State of a service which is essential'],
    ],
  },
  nis2NoType: {
    text: 'None of the types in the annexes',
    law: 'RJC 3(1), Annexes I and II',
    eu: 'NIS2 2(1), Annexes I and II',
    quotes: [
      ['RJC', 'aplica-se às entidades privadas de um dos tipos que constam nos anexos i ou ii'],
      ['NIS2', 'applies to public or private entities of a type referred to in Annex I or II'],
    ],
  },
  nis2Small: {
    text: 'A type in the annexes, but smaller than a medium-sized company',
    law: 'RJC 3(1)(a), Annex III 2(2)',
    eu: 'NIS2 2(1)',
    quotes: [['RJC', 'Sejam qualificadas como médias empresas nos termos do artigo 2.º do anexo iii']],
  },
  nis2Judgment: {
    text: 'A small company is still in if a failure could seriously hit public safety, security or health, or if it matters to the whole country or region. That\'s for the CNCS to judge',
    law: 'RJC 3(2)(c) to (e), 8(3)',
    eu: 'NIS2 2(2)(c) to (e)',
    quotes: [
      ['RJC', 'possa afetar consideravelmente a segurança pública, a proteção pública ou a saúde pública'],
      ['RJC', 'crítica devido à sua importância específica, a nível nacional ou regional'],
      ['NIS2', 'could have a significant impact on public safety, public security or public health'],
    ],
  },
  nis2Public: {
    text: 'Public bodies and higher education have rules of their own, which this tool doesn\'t cover',
    law: 'RJC 3(3), 3(4), 3(6), 7',
    eu: 'NIS2 2(2)(f), 2(5)',
    quotes: [
      ['RJC', 'O presente decreto-lei aplica-se à Administração Pública'],
      ['RJC', 'O presente decreto-lei aplica-se às instituições de ensino superior'],
    ],
  },
  nis2Abroad: {
    text: 'Under another country\'s law, not the Portuguese one. This tool only knows Portugal',
    law: 'RJC 4(1)',
    eu: 'NIS2 26(1)',
    quotes: [
      ['RJC', 'Tenham estabelecimento no território nacional'],
      ['RJC', 'Tenham o seu estabelecimento principal no território nacional'],
      ['NIS2', 'under the jurisdiction of the Member State in which they are established'],
      ['NIS2', 'under the jurisdiction of the Member State in which they have their main establishment'],
      ['NIS2', 'under the jurisdiction of the Member State in which they provide their services'],
    ],
  },
  nis2EuOnly: {
    text: 'NIS2 lists this type, the annexes of the Portuguese law don\'t. Ask the CNCS which one counts',
    law: 'RJC Annex I 5, Annex II 5(a)',
    eu: 'NIS2 Annex I 5',
    quotes: [
      ['RJC', 'com exceção das entidades que fabricam dispositivos médicos referidas no quinto travessão do ponto 5 do anexo i da Diretiva (UE) 2022/2555'],
      ['NIS2', 'Entities manufacturing basic pharmaceutical products and pharmaceutical preparations'],
    ],
  },
  nis2ToldNoType: {
    text: 'An authority has classed the company, but none of the types in the annexes was picked. One of the two can\'t be right',
    law: 'RJC 6(1)(f), 6(3)',
    eu: 'NIS2 3(1)(e), 3(2)',
    quotes: [['RJC', 'Qualquer outra entidade de um dos tipos constantes dos anexos i ou ii']],
  },
  nis2Defence: {
    text: 'Work done only for defence, police or intelligence bodies is left out, but only that work. Ask a lawyer what\'s left',
    law: 'RJC 3(7)(f)',
    eu: 'NIS2 2(8)',
    quotes: [['RJC', 'Às entidades privadas que prestem serviços exclusivamente a uma ou mais entidades previstas nas alíneas anteriores']],
  },
  nis2Finance: {
    text: 'For security measures and incident reports, the financial sector\'s own regulation (DORA) goes first',
    law: 'RJC 3(9)',
    eu: 'NIS2 4',
    quotes: [['RJC', 'não prejudica o disposto no Regulamento (UE) 2022/2554']],
  },
  classCritical: {
    text: 'Essential: a critical entity, whatever its size',
    law: 'RJC 6(1)(e)', eu: 'NIS2 3(1)(f)',
    quotes: [['RJC', 'As entidades identificadas como entidades críticas nos termos da Diretiva (UE) 2022/2557'], ['NIS2', 'entities identified as critical entities under Directive (EU) 2022/2557, referred to in Article 2(3)']],
  },
  classAnySize: {
    text: 'Essential: qualified trust services, top-level domains and DNS are, whatever their size',
    law: 'RJC 6(1)(b)', eu: 'NIS2 3(1)(b)',
    quotes: [['RJC', 'Os prestadores de serviços de confiança qualificados e registo de nomes de domínio de topo, e os prestadores de serviços de sistemas de nomes de domínio, independentemente da sua dimensão'], ['NIS2', 'qualified trust service providers and top-level domain name registries as well as DNS service providers, regardless of their size']],
  },
  classTelecom: {
    text: 'Essential: communications for the public, of medium size or bigger',
    law: 'RJC 6(1)(a), 6(1)(c)', eu: 'NIS2 3(1)(a), 3(1)(c)',
    quotes: [['RJC', 'As empresas que oferecem redes públicas de comunicações eletrónicas ou serviços de comunicações eletrónicas acessíveis ao público que sejam consideradas médias empresas'], ['NIS2', 'which qualify as medium-sized enterprises under Article 2 of the Annex to Recommendation 2003/361/EC;']],
  },
  classLarge: {
    text: 'Essential: a type in Annex I, and bigger than medium',
    law: 'RJC 6(1)(a)', eu: 'NIS2 3(1)(a)',
    quotes: [['RJC', 'As entidades de um dos tipos referidos no anexo i ao presente decreto-lei que excedam os limiares para as médias empresas'], ['NIS2', 'entities of a type referred to in Annex I which exceed the ceilings for medium-sized enterprises']],
  },
  classTold: {
    text: 'The class the authority gave it',
    law: 'RJC 6(1)(f), 6(3)', eu: 'NIS2 3(1)(e), 3(2)',
    quotes: [['RJC', 'que seja qualificada como entidade essencial com base no respetivo grau de exposição da entidade aos riscos'], ['NIS2', 'that are identified by a Member State as essential entities pursuant to Article 2(2), points (b) to (e)']],
  },
  classRest: {
    text: 'Important: in scope, but none of the reasons for "essential"',
    law: 'RJC 6(2)', eu: 'NIS2 3(2)',
    quotes: [['RJC', 'que não sejam consideradas entidades essenciais ao abrigo do número anterior'], ['NIS2', 'which do not qualify as essential entities pursuant to paragraph 1 of this Article shall be considered to be important entities']],
  },
  classJudgment: {
    text: 'Essential or important is for the CNCS to decide here, after hearing the company',
    law: 'RJC 6(1)(f), 6(3), 8(3), 8(4)', eu: 'NIS2 3(1)(e), 3(2)',
    quotes: [['RJC', 'A qualificação das entidades pelo CNCS com base nos critérios previstos nas alíneas d) e f)'], ['RJC', 'precedida de audiência prévia da entidade em causa']],
  },
  classDomains: {
    text: 'Domain name registration is in scope, but it isn\'t a type in the annexes, and the classes only cover those. Ask the CNCS',
    law: 'RJC 3(2)(a)(iii), 6(2)', eu: 'NIS2 2(4), 3(2)',
    quotes: [['RJC', 'são entidades importantes as entidades dos tipos referidos nos anexos i e ii']],
  },
  fineVerySerious: {
    text: 'Such as not taking the security measures, or not reporting an incident',
    law: 'RJC 61(2)', eu: 'NIS2 34(4), 34(5)',
    quotes: [
      ['RJC', 'De € 2 000,00 a € 10 000 000,00 ou a 2 % do volume de negócios anual a nível mundial'],
      ['RJC', 'De € 1 250,00 a € 7 000 000,00 ou num montante máximo não inferior a 1,4 % do volume de negócios'],
      ['RJC', 'De € 350,00 a € 200 000,00, se praticadas por uma pessoa singular'],
      ['NIS2', 'administrative fines of a maximum of at least EUR 10 000 000 or of a maximum of at least 2 %'],
      ['NIS2', 'administrative fines of a maximum of at least EUR 7 000 000 or of a maximum of at least 1,4 %'],
    ],
  },
  fineSerious: {
    text: 'Such as not registering, or not following an order',
    law: 'RJC 62(2)',
    quotes: [
      ['RJC', 'De € 1 250,00 a € 5 000 000,00 ou a 1 % do volume de negócios anual a nível mundial'],
      ['RJC', 'De € 875,00 a € 3 500 000,00 ou num montante máximo não inferior a 0,7 % do volume de negócios'],
      ['RJC', 'De € 250,00 a € 125 000,00, se praticadas por uma pessoa singular'],
    ],
  },
  fineMinor: {
    text: 'Mostly about false or expired security certificates',
    law: 'RJC 63(2)',
    quotes: [['RJC', 'De € 875,00 a € 45 000,00, se praticadas por uma pessoa coletiva'], ['RJC', 'De € 250,00 a € 3 750,00, se praticadas por uma pessoa singular']],
  },
  groupTurnover: {
    text: 'Portugal counts the turnover of the company itself for the fine, NIS2 that of the whole group',
    law: 'RJC 61(2)', eu: 'NIS2 34(4), 34(5)',
    quotes: [['RJC', 'da entidade essencial em causa, consoante o montante que for mais elevado'], ['NIS2', 'of the undertaking to which the essential entity belongs, whichever is higher']],
  },
  nis2Register: {
    text: 'The company has to register on the platform of the CNCS. Look up the deadline there',
    law: 'RJC 8(1)', eu: 'NIS2 3(4)',
    quotes: [['RJC', 'As entidades previstas no artigo 3.º identificam-se em plataforma eletrónica disponibilizada pelo CNCS']],
  },
  nis2Dates: {
    text: 'The law is in force since 3 April 2026. The security measures and their fines count from 22 June 2028, two years after CNCS Regulation 756/2026',
    law: 'Decreto-Lei 125/2025, 10(2), 11',
    quotes: [['RJC', 'produz efeitos 24 meses após a publicação da regulamentação'], ['RJC', 'entra em vigor 120 dias após a sua publicação']],
  },
  nis2Warning: {
    text: 'Unless it was on purpose, a warning with a deadline comes before any fine. Negligence halves it. Until 3 April 2027 a company can ask to be let off',
    law: 'RJC 64, 65, 66(5)',
    quotes: [
      ['RJC', 'Exceto em caso de dolo, a instauração de processo de contraordenação depende de prévia advertência do agente'],
      ['RJC', 'puníveis a título negligente, sendo os limites mínimos e máximos das coimas reduzidos a metade'],
      ['RJC', 'durante 12 meses a contar da entrada em vigor do presente decreto-lei'],
    ],
  },
  eaaProducts: {
    text: 'Makes, imports or sells products on the list for consumers. That counts whatever the size',
    law: 'DL 82/2022 2(1)', eu: 'EAA 2(1)',
    quotes: [['DL82', 'o presente decreto-lei aplica-se aos seguintes produtos'], ['EAA', 'This Directive applies to the following products placed on the market after 28 June 2025']],
  },
  eaaServices: {
    text: 'Offers services on the list to consumers, and isn\'t a micro company',
    law: 'DL 82/2022 2(3), 39(1)', eu: 'EAA 2(2), 3(23)',
    quotes: [
      ['DL82', 'aos serviços prestados aos consumidores a partir desta data'],
      ['EAA', 'an enterprise which employs fewer than 10 persons and which has an annual turnover not exceeding EUR 2 million or an annual balance sheet total not exceeding EUR 2 million'],
      ['EAA', 'at the individual request of a consumer with a view to concluding a consumer contract'],
      ['EAA', 'for purposes which are outside his trade, business, craft or profession'],
    ],
  },
  eaaMicro: {
    text: 'No products on the list, and services don\'t count for a micro company: fewer than 10 people, and turnover or balance sheet up to 2 million',
    law: 'DL 82/2022 2(5)(b)', eu: 'EAA 4(5), 3(23)',
    quotes: [['DL82', 'Às microempresas que prestam os serviços previstos no n.º 3'], ['EAA', 'Microenterprises providing services shall be exempt from complying with the accessibility requirements']],
  },
  eaaNothing: {
    text: 'No product or service on the list',
    law: 'DL 82/2022 2(1), 2(3)', eu: 'EAA 2(1), 2(2)',
    quotes: [['DL82', 'o presente decreto-lei é aplicável aos seguintes serviços']],
  },
  eaaPublic: {
    text: 'Public bodies have a law of their own for websites and apps, which this tool doesn\'t cover',
    law: 'DL 82/2022 2(6)(f)',
    quotes: [['DL82', 'Diretiva (UE) 2016/2102 do Parlamento Europeu e do Conselho, de 26 de outubro de 2016']],
  },
  eaaAbroad: {
    text: 'Not established in Portugal. Another country\'s law may count, or the Portuguese one too for what\'s sold here. This tool doesn\'t cover that',
    law: 'DL 82/2022 2',
    quotes: [],
  },
  eaaMicroProducts: {
    text: 'Only the products count. Its services are out, because it\'s a micro company',
    law: 'DL 82/2022 2(5)(b)', eu: 'EAA 4(5)',
    quotes: [['DL82', 'Às microempresas que prestam os serviços previstos no n.º 3']],
  },
  eaaBurden: {
    text: 'If a requirement would change the product or service at its core, or be too heavy a burden, it falls away. But only after a written assessment. Micro companies with products only have to explain it when asked',
    law: 'DL 82/2022 14(1) to (5)', eu: 'EAA 14(1) to (4)',
    quotes: [['DL82', 'Não resulte na imposição de encargos desproporcionados aos operadores económicos'], ['DL82', 'conservar os respetivos resultados durante um período de cinco anos']],
  },
  eaaOldContracts: {
    text: 'Counts since 28 June 2025. Older products may still be used for services until 28 June 2030. For old contracts the texts differ: signed before 28 June 2025 in the EU text, before 7 December 2022 in the Portuguese one',
    law: 'DL 82/2022 38(1), 38(2), 39(1), 40', eu: 'EAA 32(1)',
    quotes: [
      ['DL82', 'O presente decreto-lei produz efeitos a partir de 28 de junho de 2025'],
      ['DL82', 'celebrados antes da sua entrada em vigor'],
      ['DL82', 'entra em vigor no dia seguinte à sua publicação'],
      ['EAA', 'Service contracts agreed before 28 June 2025 may continue without alteration until they expire'],
    ],
  },
  eaaContent: {
    text: 'Some content is out: videos and office files from before 28 June 2025, maps, other people\'s content, archives',
    law: 'DL 82/2022 2(5)(a)', eu: 'EAA 2(4)',
    quotes: [['DL82', 'Conteúdos pré-gravados em multimédia dinâmica'], ['EAA', 'third-party content that is neither funded, developed by, or under the control of, the economic operator concerned']],
  },
  eaaFineVerySerious: {
    text: 'Such as selling something that isn\'t accessible, or having no assessment. Negligence halves it',
    law: 'DL 82/2022 29(2)(b), 29(4)(a), 29(6); RGCO 17(1), 17(2)',
    quotes: [
      ['DL82', 'de € 24 000 até ao limiar máximo previsto no Decreto-Lei n.º 433/82'],
      ['DL82', 'de € 2000 até ao limiar máximo previsto no Decreto-Lei n.º 433/82'],
      ['DL82', 'A tentativa e a negligência são puníveis, sendo os limites mínimo e máximo reduzidos para metade'],
      ['RGCO', 'mínimo da coima aplicável às pessoas singulares é de E 3,74 e o máximo de E 3740,98'],
      ['RGCO', 'máximo da coima aplicável às pessoas colectivas é de E 44 891,81'],
    ],
  },
  eaaFineSerious: {
    text: 'Other duties, such as missing labels or documents',
    law: 'DL 82/2022 29(2)(a)',
    quotes: [['DL82', 'de € 12 000 a € 24 000'], ['DL82', 'de € 650 a € 1500']],
  },
} satisfies Record<string, Rule>;

export type RuleId = keyof typeof RULES;

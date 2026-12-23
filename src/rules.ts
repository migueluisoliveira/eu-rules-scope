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
} satisfies Record<string, Rule>;

export type RuleId = keyof typeof RULES;

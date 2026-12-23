/** What the Accessibility Act covers. Everything here only counts when it's for consumers. */
export interface Covered { id: string; label: string; law: string; eu: string; quote: string }

const item = (law: string, eu: string) => (id: string, label: string, quote: string): Covered => ({ id, label, law: `DL 82/2022 ${law}`, eu: `EAA ${eu}`, quote });

export const PRODUCTS: Covered[] = [
  item('2(1)(a)', '2(1)(a)')('computers', 'computers for consumers (also tablets and smartphones), and their operating systems', 'Equipamentos informáticos para uso geral dos consumidores'),
  item('2(1)(b)(i)', '2(1)(b)(i)')('payment-terminals', 'payment terminals', 'Terminais de pagamento'),
  item('2(1)(b), 2(2)', '2(1)(b)(ii)')('self-service-terminals', 'cash, ticket, check-in and information machines, used for a service on the services list', 'referem-se aos destinados à prestação de serviços abrangidos pelo presente decreto-lei'),
  item('2(1)(c)', '2(1)(c)')('communication-devices', 'devices for consumers to phone or message, such as smartphones', 'utilizados para serviços de comunicações eletrónicas'),
  item('2(1)(d)', '2(1)(d)')('tv-devices', 'devices for consumers to watch TV or streaming', 'utilizados para aceder a serviços de comunicação social audiovisual'),
  item('2(1)(e)', '2(1)(e)')('e-readers', 'e-readers', 'Leitores de livros eletrónicos'),
];

export const SERVICES: Covered[] = [
  item('2(3)(a)', '2(2)(a)')('communications', 'phone, internet or messaging for consumers', 'com exceção dos serviços de transmissão utilizados para a prestação de serviços máquina a máquina'),
  item('2(3)(b)', '2(2)(b)')('tv-access', 'websites, apps or players that give access to TV or streaming', 'Serviços que fornecem acesso a serviços de comunicação social audiovisual'),
  item('2(3)(c)', '2(2)(c)')('passenger-transport', 'website, app, e-tickets or travel information for passengers by air, bus, rail or water (not city or regional)', 'serviços de transporte aéreo, de autocarro, ferroviário, marítimo e por vias navegáveis interiores de passageiros'),
  item('2(3)(d)', '2(2)(c)(v)')('local-transport-terminals', 'self-service machines of city, suburban or regional transport', 'Aos terminais de autosserviços interativos dos serviços de transporte urbano e suburbano'),
  item('2(3)(e)', '2(2)(d)')('consumer-banking', 'loans, payments, accounts, investment services or e-money for consumers', 'Os seguintes serviços bancários e financeiros destinados aos consumidores'),
  item('2(3)(f)', '2(2)(e)')('e-books', 'e-books, or software for them', 'Livros eletrónicos e programas informáticos dedicados'),
  item('2(3)(g), 3', '2(2)(f), 3(30)')('e-commerce', 'consumers can buy, order or book something on its website or in its app, whatever it is', 'Serviços de comércio eletrónico'),
];

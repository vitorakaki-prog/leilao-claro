// Imóveis da vitrine, cadastrados à mão.
// Para incluir um imóvel: copie um bloco, troque os dados e coloque as fotos em public/imoveis/<slug>/.
// A análise é calculada pelo motor a partir de `entrada`; nada aqui é digitado à mão no resultado.

import { analisar, type EntradaAnalise, type ResultadoAnalise } from '@/engine/analisar';

export const SELIC_PADRAO = 0.1375; // Copom, 4/11/2026

export interface Imovel {
  slug: string;
  titulo: string;
  tipo: 'Apartamento' | 'Casa';
  bairro: string;
  cidade: string;
  quartos?: number;
  vagas?: number;
  /** Caminhos em /public, ex.: /imoveis/apto-saude/1.jpg. Vazio = imagem padrão. */
  fotos: string[];
  descricao?: string;
  linkAnuncio?: string;
  /** Endereço completo como no anúncio. */
  endereco?: string;
  /** Número do imóvel na Caixa, para achar o anúncio. */
  numeroCaixa?: string;
  /** Data e hora da disputa, ex.: "14/12/2026 às 10h". */
  dataDisputa?: string;
  /** Imóvel fictício, usado só para demonstrar a vitrine. */
  exemplo?: boolean;
  /** false = cadastrado, mas fora da vitrine (aguardando aprovação). */
  publicado?: boolean;
  entrada: EntradaAnalise;
}

const base = { selic: SELIC_PADRAO } as const;
const checklistOk = { matriculaConferida: 'sim', leilaoJudicial: 'nao', hipotecaOuPenhoraTerceiro: 'nao', penhoraTrabalhista: 'nao', bemDeFamilia: 'nao', fraudeExecucao: 'nao', usucapiao: 'nao' } as const;

/** Campos lidos do anúncio da Caixa (aparecem como "confirmado" na conta). */
const doAnuncio = (...campos: (keyof EntradaAnalise)[]) => Object.fromEntries(campos.map((c) => [c, 'confirmado'])) as EntradaAnalise['origens'];
const CAMPOS_PADRAO: (keyof EntradaAnalise)[] = ['valorAvaliacao', 'valorMinimo', 'modalidade', 'temLeiloeiro', 'areaPrivativaM2', 'condominioPagoPor', 'iptuPagoPor'];

// Imóveis reais da Caixa, cadastrados a partir de prints dos anúncios (30/11/2026).
// Ocupação e matrícula não foram conferidas: ficam como "não informado" / "não verificado".
export const IMOVEIS: Imovel[] = [
  {
    slug: 'leilao-saude-dez-celeste',
    publicado: false, // aguardando decisão sobre a vitrine só com nota D
    titulo: 'Apartamento na Saúde',
    tipo: 'Apartamento',
    bairro: 'Saúde',
    cidade: 'São Paulo',
    quartos: 2,
    fotos: ['/imoveis/leilao-saude-dez-celeste/1.jpg'],
    descricao: 'Cond. Res. Dez Celeste. 2 quartos, sala, cozinha e banheiro. Aceita FGTS. O anúncio não informa se está ocupado.',
    endereco: 'Av. dos Ourives, 840, apto 507, torre 3, Saúde (21º subdistrito), São Paulo (CEP 04194-260)',
    numeroCaixa: '878771260283-0',
    dataDisputa: '26/01/2027 (1º leilão, R$ 223 mil) e 01/02/2027 (2º leilão, R$ 176 mil)',
    entrada: {
      ...base,
      valorAvaliacao: 223_000,
      valorMinimo: 176_458.76,
      modalidade: 'leilao_sfi',
      temLeiloeiro: 'sim',
      areaPrivativaM2: 34.65,
      bairro: 'Saúde',
      condominioPagoPor: 'comprador_integral',
      iptuPagoPor: 'comprador',
      matriculaDisponivel: true,
      habitacaoInteresseSocial: true,
      origens: doAnuncio(...CAMPOS_PADRAO),
    },
  },
  {
    slug: 'leilao-reserva-das-cores',
    publicado: false, // aguardando decisão sobre a vitrine só com nota D
    titulo: 'Apartamento na Zona Norte',
    tipo: 'Apartamento',
    bairro: 'Zona Norte',
    cidade: 'São Paulo',
    quartos: 2,
    vagas: 1,
    fotos: ['/imoveis/leilao-reserva-das-cores/1.jpg'],
    descricao: 'Cond. Reserva das Cores, Ed. Primavera. 2 quartos, 1 vaga, sala, cozinha e banheiro. Aceita FGTS. O 1º leilão foi em 30/11; vale o 2º. O anúncio não informa o bairro nem se está ocupado.',
    endereco: 'Av. Nelson Palma Travassos, 374, apto 204, torre 6, São Paulo (CEP 02998-000)',
    numeroCaixa: '855553351811-6',
    dataDisputa: '04/12/2026 às 10h (2º leilão)',
    entrada: {
      ...base,
      valorAvaliacao: 244_000,
      valorMinimo: 208_505.06,
      modalidade: 'leilao_sfi',
      temLeiloeiro: 'sim',
      areaPrivativaM2: 44.1,
      bairro: 'Zona Norte',
      condominioPagoPor: 'comprador_integral',
      iptuPagoPor: 'comprador',
      matriculaDisponivel: true,
      origens: doAnuncio(...CAMPOS_PADRAO),
    },
  },
  {
    slug: 'leilao-pirituba-metrocasa-jaragua',
    publicado: false, // aguardando decisão sobre a vitrine só com nota D
    titulo: 'Apartamento em Pirituba',
    tipo: 'Apartamento',
    bairro: 'Pirituba',
    cidade: 'São Paulo',
    quartos: 1,
    fotos: ['/imoveis/leilao-pirituba-metrocasa-jaragua/1.jpg'],
    descricao: 'Metrocasa Jaraguá. 1 quarto, sala, cozinha e banheiro. Aceita FGTS. O 1º leilão pede mais que a avaliação; o 2º sai por R$ 113 mil. O anúncio não informa se está ocupado.',
    endereco: 'Av. Jornalista Paulo Zingg, 1031, apto 1207, torre 1, Pirituba (31º subdistrito), São Paulo (CEP 05157-030)',
    numeroCaixa: '878771570250-9',
    dataDisputa: '25/01/2027 (1º leilão, R$ 231 mil) e 29/01/2027 (2º leilão, R$ 113 mil)',
    entrada: {
      ...base,
      valorAvaliacao: 188_000,
      valorMinimo: 113_029.82,
      modalidade: 'leilao_sfi',
      temLeiloeiro: 'sim',
      areaPrivativaM2: 28.23,
      bairro: 'Pirituba',
      condominioPagoPor: 'comprador_integral',
      iptuPagoPor: 'comprador',
      matriculaDisponivel: true,
      habitacaoInteresseSocial: true,
      origens: doAnuncio(...CAMPOS_PADRAO),
    },
  },
  {
    slug: 'leilao-santo-amaro-parque-brasil',
    publicado: false, // aguardando decisão sobre a vitrine só com nota D
    titulo: 'Apartamento em Santo Amaro',
    tipo: 'Apartamento',
    bairro: 'Santo Amaro',
    cidade: 'São Paulo',
    quartos: 3,
    vagas: 1,
    fotos: ['/imoveis/leilao-santo-amaro-parque-brasil/1.jpg'],
    descricao: 'Cj. Res. Parque Brasil, condomínio fechado na Av. Giovanni Gronchi. 3 quartos, 1 vaga, área de serviço. Só à vista. Atenção: o anúncio informa gravame/penhora/indisponibilidade averbada na matrícula e regularização por conta do comprador.',
    endereco: 'Av. Giovanni Gronchi, 6675, apto 26, Santo Amaro (29º subdistrito), São Paulo (CEP 05724-005)',
    numeroCaixa: '144440524438-2',
    dataDisputa: '26/01/2027 (1º leilão, R$ 425 mil) e 01/02/2027 (2º leilão, R$ 689 mil)',
    entrada: {
      ...base,
      valorAvaliacao: 424_752.8,
      valorMinimo: 424_752.8,
      modalidade: 'leilao_sfi',
      temLeiloeiro: 'sim',
      areaPrivativaM2: 68.14,
      bairro: 'Santo Amaro',
      condominioPagoPor: 'comprador_integral',
      iptuPagoPor: 'comprador',
      matriculaDisponivel: true,
      precisaRegularizacaoFiscal: true,
      checklist: { hipotecaOuPenhoraTerceiro: 'sim' },
      texto: 'Imóvel com gravame/penhora/indisponibilidade averbada na matrícula. Regularização por conta do adquirente.',
      origens: doAnuncio(...CAMPOS_PADRAO),
    },
  },
  {
    slug: 'licitacao-itaquera-adelia-chohfi',
    publicado: false, // aguardando decisão sobre a vitrine só com nota D
    titulo: 'Apartamento em Itaquera',
    tipo: 'Apartamento',
    bairro: 'Itaquera',
    cidade: 'São Paulo',
    quartos: 2,
    fotos: ['/imoveis/licitacao-itaquera-adelia-chohfi/1.jpg'],
    descricao: 'Cond. Res. Plano e São Mateus – Ragueb Chohfi. 2 quartos, sala, cozinha, banheiro e área de serviço. Aceita FGTS. O anúncio não informa se está ocupado.',
    endereco: 'Av. Adélia Chohfi, 615, apto 106, Itaquera, São Paulo (CEP 08320-395)',
    numeroCaixa: '878771591968-0',
    dataDisputa: '14/12/2026 às 10h',
    entrada: {
      ...base,
      valorAvaliacao: 233_274.57,
      valorMinimo: 140_994.3,
      modalidade: 'licitacao_aberta',
      temLeiloeiro: 'sim',
      areaPrivativaM2: 33.48,
      bairro: 'Itaquera',
      condominioPagoPor: 'comprador_ate_limite',
      iptuPagoPor: 'comprador_ate_limite',
      matriculaDisponivel: true,
      habitacaoInteresseSocial: true,
      averbacaoLeiloesPendente: true,
      origens: doAnuncio(...CAMPOS_PADRAO),
    },
  },
  // ── Exemplos fictícios: sair quando houver 5 reais ──
  {
    slug: 'exemplo-apartamento-saude',
    titulo: 'Apartamento na Saúde',
    tipo: 'Apartamento',
    bairro: 'Saúde',
    cidade: 'São Paulo',
    quartos: 2,
    vagas: 1,
    fotos: [],
    descricao: 'Apartamento de 2 quartos, a 10 minutos do metrô. Vazio, pronto para reforma leve.',
    exemplo: true,
    entrada: { ...base, valorAvaliacao: 400_000, valorMinimo: 200_000, modalidade: 'venda_direta_online', temLeiloeiro: 'nao', areaPrivativaM2: 60, bairro: 'Saúde', ocupacao: 'desocupado', despesaMensal: 700, dividaCondominio: 0, checklist: checklistOk },
  },
  {
    slug: 'exemplo-apartamento-tatuape',
    titulo: 'Apartamento no Tatuapé',
    tipo: 'Apartamento',
    bairro: 'Tatuapé',
    cidade: 'São Paulo',
    quartos: 2,
    vagas: 1,
    fotos: [],
    descricao: 'Prédio com lazer, perto do Shopping Metrô Tatuapé. Ocupado pelo antigo dono.',
    exemplo: true,
    entrada: { ...base, valorAvaliacao: 420_000, valorMinimo: 230_000, modalidade: 'venda_direta_online', temLeiloeiro: 'nao', areaPrivativaM2: 58, bairro: 'Tatuapé', ocupacao: 'ocupado_devedor', despesaMensal: 750, dividaCondominio: 0, checklist: checklistOk },
  },
  {
    slug: 'exemplo-casa-itaquera',
    titulo: 'Casa em Itaquera',
    tipo: 'Casa',
    bairro: 'Itaquera',
    cidade: 'São Paulo',
    quartos: 3,
    vagas: 2,
    fotos: [],
    descricao: 'Sobrado de 3 quartos com quintal. O anúncio diz que está ocupado, sem dizer por quem.',
    exemplo: true,
    entrada: { ...base, valorAvaliacao: 380_000, valorMinimo: 205_000, modalidade: 'licitacao_aberta', areaPrivativaM2: 110, bairro: 'Itaquera', ocupacao: 'ocupado_nao_informado' },
  },
  {
    slug: 'exemplo-studio-pinheiros',
    titulo: 'Studio em Pinheiros',
    tipo: 'Apartamento',
    bairro: 'Pinheiros',
    cidade: 'São Paulo',
    quartos: 1,
    vagas: 0,
    fotos: [],
    descricao: 'Studio novo perto do metrô Fradique Coutinho. Desocupado, mas o desconto é pequeno.',
    exemplo: true,
    entrada: { ...base, valorAvaliacao: 520_000, valorMinimo: 410_000, modalidade: 'venda_online', temLeiloeiro: 'nao', areaPrivativaM2: 32, bairro: 'Pinheiros', ocupacao: 'desocupado', despesaMensal: 900, dividaCondominio: 0, checklist: checklistOk },
  },
  {
    slug: 'exemplo-apartamento-vila-mariana',
    titulo: 'Apartamento na Vila Mariana',
    tipo: 'Apartamento',
    bairro: 'Vila Mariana',
    cidade: 'São Paulo',
    quartos: 2,
    vagas: 1,
    fotos: [],
    descricao: 'Apartamento de 2 quartos a 5 minutos do metrô Santa Cruz. Vazio. Vendido em leilão, com leiloeiro.',
    exemplo: true,
    entrada: { ...base, valorAvaliacao: 560_000, valorMinimo: 275_000, modalidade: 'leilao_sfi', temLeiloeiro: 'sim', areaPrivativaM2: 65, bairro: 'Vila Mariana', ocupacao: 'desocupado', despesaMensal: 850, dividaCondominio: 0, checklist: checklistOk },
  },
  {
    slug: 'exemplo-apartamento-santana',
    titulo: 'Apartamento em Santana',
    tipo: 'Apartamento',
    bairro: 'Santana',
    cidade: 'São Paulo',
    quartos: 3,
    vagas: 1,
    fotos: [],
    descricao: 'Três quartos perto do metrô Santana. Ocupado pelo antigo dono, mas com bom desconto.',
    exemplo: true,
    entrada: { ...base, valorAvaliacao: 480_000, valorMinimo: 178_000, modalidade: 'venda_direta_online', temLeiloeiro: 'nao', areaPrivativaM2: 70, bairro: 'Santana', ocupacao: 'ocupado_devedor', despesaMensal: 800, dividaCondominio: 0, checklist: checklistOk },
  },
  {
    slug: 'exemplo-casa-mooca',
    titulo: 'Casa na Mooca',
    tipo: 'Casa',
    bairro: 'Mooca',
    cidade: 'São Paulo',
    quartos: 3,
    vagas: 2,
    fotos: [],
    descricao: 'Casa térrea com desconto alto. A matrícula mostra uma ação de usucapião em andamento.',
    exemplo: true,
    entrada: { ...base, valorAvaliacao: 650_000, valorMinimo: 300_000, modalidade: 'venda_direta_online', temLeiloeiro: 'nao', areaPrivativaM2: 120, bairro: 'Mooca', ocupacao: 'terceiro_sem_contrato', despesaMensal: 300, dividaCondominio: 0, checklist: { ...checklistOk, matriculaConferida: 'nao', usucapiao: 'sim' } },
  },
  {
    slug: 'exemplo-apartamento-butanta',
    titulo: 'Apartamento no Butantã',
    tipo: 'Apartamento',
    bairro: 'Butantã',
    cidade: 'São Paulo',
    quartos: 2,
    vagas: 1,
    fotos: [],
    descricao: 'Perto da USP e do metrô Butantã. Vazio, com condomínio atrasado por conta do comprador. A matrícula ainda não foi conferida.',
    exemplo: true,
    entrada: { ...base, valorAvaliacao: 450_000, valorMinimo: 215_000, modalidade: 'venda_online', temLeiloeiro: 'nao', areaPrivativaM2: 55, bairro: 'Butantã', ocupacao: 'desocupado', despesaMensal: 750, dividaCondominio: 18_000, checklist: { ...checklistOk, matriculaConferida: 'nao_verificado' } },
  },
];

export type ImovelAnalisado = Imovel & { analise: ResultadoAnalise };

/** Só os imóveis liberados para a vitrine. */
export const IMOVEIS_PUBLICADOS = IMOVEIS.filter((i) => i.publicado !== false);

export function imoveisAnalisados(): ImovelAnalisado[] {
  return IMOVEIS_PUBLICADOS.map((i) => ({ ...i, analise: analisar(i.entrada) }));
}

export function imovelPorSlug(slug: string): ImovelAnalisado | undefined {
  const i = IMOVEIS_PUBLICADOS.find((x) => x.slug === slug);
  return i && { ...i, analise: analisar(i.entrada) };
}

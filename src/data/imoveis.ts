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
  /** Imóvel fictício, usado só para demonstrar a vitrine. */
  exemplo?: boolean;
  entrada: EntradaAnalise;
}

const base = { selic: SELIC_PADRAO, despesaMensal: undefined } as const;
const checklistOk = { matriculaConferida: 'sim', leilaoJudicial: 'nao', hipotecaOuPenhoraTerceiro: 'nao', penhoraTrabalhista: 'nao', bemDeFamilia: 'nao', fraudeExecucao: 'nao', usucapiao: 'nao' } as const;

export const IMOVEIS: Imovel[] = [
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

export function imoveisAnalisados(): ImovelAnalisado[] {
  return IMOVEIS.map((i) => ({ ...i, analise: analisar(i.entrada) }));
}

export function imovelPorSlug(slug: string): ImovelAnalisado | undefined {
  const i = IMOVEIS.find((x) => x.slug === slug);
  return i && { ...i, analise: analisar(i.entrada) };
}

import { describe, expect, it } from 'vitest';
import { extrair } from './extrator';

// Texto montado a partir do layout conhecido da página da Caixa (não é um anúncio real).
const anuncio = `CONDOMINIO RESIDENCIAL EXEMPLO - APTO 12
Valor de avaliação: R$ 400.000,00
Valor mínimo de venda: R$ 240.000,00 ( desconto de 40,00%)
Tipo de imóvel: Apartamento
Quartos: 2
Garagem: 1
Número do imóvel: 1444400123456
Matrícula(s): 123456
Comarca: SAO PAULO-SP
Inscrição imobiliária: 039.123.0456-7
Área total = 89,43m2
Área privativa = 60,00m2
Endereço:
RUA EXEMPLO, N. 100, APTO 12, VILA MARIANA - CEP: 04000-000, SAO PAULO - SAO PAULO
Descrição:
Apartamento, Ocupado. 2 dormitórios, sala, cozinha.
Regras para pagamento das despesas (caso existam):
Condomínio: Sob responsabilidade do comprador, até o limite de 10% em relação ao valor de avaliação do imóvel.
Tributos: Sob responsabilidade do comprador.
Venda Direta Online`;

describe('extrator', () => {
  it('lê os campos principais', () => {
    const r = extrair(anuncio);
    expect(r.campos).toMatchObject({
      valorAvaliacao: 400_000,
      valorMinimo: 240_000,
      modalidade: 'venda_direta_online',
      areaPrivativaM2: 60,
      bairro: 'Vila Mariana',
      ocupacao: 'ocupado_nao_informado',
      condominioPagoPor: 'comprador_ate_limite',
      iptuPagoPor: 'comprador',
      matriculaDisponivel: true,
    });
    expect(r.campos.origens?.valorAvaliacao).toBe('confirmado');
    expect(r.info.inscricaoImobiliaria).toBe('039.123.0456-7');
    expect(r.faltando).toEqual([]);
  });

  it('leilão com 1º e 2º: usa o 2º como mínimo e detecta leiloeiro', () => {
    const r = extrair(`Leilão SFI - Edital Único
Valor de avaliação: R$ 500.000,00
Valor mínimo de venda 1º Leilão: R$ 520.000,00
Valor mínimo de venda 2º Leilão: R$ 300.000,00
Leiloeiro(a): FULANO DE TAL
Imóvel desocupado`);
    expect(r.campos.valorMinimo).toBe(300_000);
    expect(r.info.valor1Leilao).toBe(520_000);
    expect(r.campos.modalidade).toBe('leilao_sfi');
    expect(r.campos.temLeiloeiro).toBe('sim');
    expect(r.campos.ocupacao).toBe('desocupado');
  });

  it('bairro fora da tabela sai do formato do endereço', () => {
    const r = extrair('Endereço: RUA X, N. 1, JARDIM INEXISTENTE - CEP: 08000-000, SAO PAULO - SAO PAULO');
    expect(r.campos.bairro).toBe('Jardim Inexistente');
  });

  it('o que não encontra vai para a lista de faltando', () => {
    const r = extrair('texto qualquer sem dados');
    expect(r.faltando).toEqual(expect.arrayContaining(['Valor de avaliação', 'Valor mínimo de venda', 'Modalidade', 'Ocupação']));
  });

  it('anúncio real da Caixa (Licitação Aberta, Itaquera, transcrito de prints de 30/11/2026)', () => {
    const real = `COND RES PLANO E SÃO MATEUS-RAGUEB CHOHFI
Valor de avaliação: R$ 233.274,57
Valor mínimo de venda: R$ 140.994,30 ( desconto de 39,56%)
Tipo de imóvel: Apartamento
Quartos: 2
Número do imóvel: 878771591968-0
Matrícula(s): 347048
Comarca: SAO PAULO-SP
Ofício: 09
Inscrição imobiliária: 15216600158
Averbação dos leilões negativos: Em tratamento
Área total = 45,41m2
Área privativa = 33,48m2
Licitação Aberta
Edital: 0046/0326 - CPVE/RE
Número do item: 453
Leiloeiro(a): Andressa Sedrez Terres Tonial Ferreira
Data da Licitação Aberta - 14/12/2026 - 10h00
Endereço:
AVENIDA ADELIA CHOHFI,N. 615 APTO. 106 HIS2, DIST DE ITAQUERA - CEP: 08320-395, SAO PAULO - SAO PAULO
Baixar matrícula do imóvel
Descrição:
2 Quartos, Área de Serviço, Wc, Sala, Cozinha. .
FORMAS DE PAGAMENTO ACEITAS:
Recursos próprios.
Permite utilização de FGTS. Consulte condições e enquadramento.
REGRAS PARA PAGAMENTO DAS DESPESAS (caso existam):
Condomínio: Sob responsabilidade do comprador, até o limite de 10% em relação ao valor de avaliação do imóvel. A CAIXA realizará o pagamento apenas do valor que exceder o limite de 10% do valor de avaliação.
Tributos: Sob responsabilidade do comprador, quando o débito for inferior a 10% do valor de avaliação. A CAIXA paga integralmente quando o débito for superior a 10% do valor de avaliação.
Atenção: Imóvel enquadrado em Habitação de Interesse Social.`;
    const r = extrair(real);
    expect(r.campos).toMatchObject({
      valorAvaliacao: 233_274.57,
      valorMinimo: 140_994.3,
      modalidade: 'licitacao_aberta',
      temLeiloeiro: 'sim',
      areaPrivativaM2: 33.48,
      bairro: 'Itaquera',
      condominioPagoPor: 'comprador_ate_limite',
      iptuPagoPor: 'comprador_ate_limite',
      habitacaoInteresseSocial: true,
      averbacaoLeiloesPendente: true,
      matriculaDisponivel: true,
    });
    expect(r.campos.ocupacao).toBeUndefined();
    expect(r.info.inscricaoImobiliaria).toBe('15216600158');
    expect(r.info.matricula).toBe('347048');
  });

  it('leilão em que o 2º é maior que o 1º: usa o 1º (Parque Brasil, 30/11/2026)', () => {
    const r = extrair(`Valor de avaliação: R$ 424.752,80
Valor mínimo de venda 1º Leilão: R$ 424.752,80
Valor mínimo de venda 2º Leilão: R$ 689.376,42
Leilão SFI
Imóvel com gravame/penhora/indisponibilidade averbada na matrícula.`);
    expect(r.campos.valorMinimo).toBe(424_752.8);
    expect(r.campos.modalidade).toBe('leilao_sfi');
  });
});

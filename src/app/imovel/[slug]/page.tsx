import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarClock, ChevronRight, DoorOpen, FileText, Receipt, ScrollText } from 'lucide-react';
import { IMOVEIS_PUBLICADOS as IMOVEIS, imovelPorSlug, type ImovelAnalisado } from '@/data/imoveis';
import { ROTULO_CURTO, semaforoDoScore, type ResultadoAnalise } from '@/engine/analisar';
import { num, pct } from '@/engine/formatar';
import { ROTULO_OCUPACAO } from '@/engine/ocupacao';
import { PREMISSAS } from '@/engine/premissas';
import { FotoImovel, SeloSemaforo, reaisCurto } from '@/components/vitrine/ui';
import { BarraInteresse } from '@/components/vitrine/TenhoInteresse';
import { LinkRegistrado } from '@/components/LinkRegistrado';
import { AnaliseCompleta, PontosAtencao, RegistrarVisita, SecaoConta } from '@/components/vitrine/AnaliseCompleta';

export function generateStaticParams() {
  return IMOVEIS.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const i = imovelPorSlug((await params).slug);
  return i ? { title: i.titulo, description: i.analise.veredito } : {};
}

const corBarra = (s: number) => (s >= 80 ? 'bg-green-600' : s >= 65 ? 'bg-green-400' : s >= 50 ? 'bg-yellow-400' : s >= 35 ? 'bg-orange-400' : 'bg-red-500');
const cartao = 'rounded-3xl bg-white p-5 ring-1 ring-stone-200/70';

/** Uma frase curta que resume o veredito. */
function manchete(a: ResultadoAnalise, minimo: number) {
  if (a.eliminatorias.length) return 'Problema grave na matrícula: não dê lance.';
  if (a.lanceRecomendado === null) return 'Não compensa em nenhum preço.';
  if (a.lanceRecomendado >= minimo) return `Vale a pena até ${reaisCurto(a.lanceRecomendado)}.`;
  return 'O preço pedido está acima do que compensa.';
}

const ddmm = (d: string) => d.slice(0, 5);

/** Linha de "O essencial": ícone, rótulo, valor curto e detalhe ao tocar. */
function Linha({ Icone, rotulo, valor, alerta, children }: { Icone: typeof DoorOpen; rotulo: string; valor: string; alerta?: boolean; children: React.ReactNode }) {
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center gap-3 py-3">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${alerta ? 'bg-amber-50 text-amber-700' : 'bg-stone-100 text-stone-700'}`}>
          <Icone className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </span>
        <span className="flex-1 text-sm text-stone-600">{rotulo}</span>
        <span className={`text-right text-sm font-medium ${alerta ? 'text-amber-800' : 'text-stone-900'}`}>{valor}</span>
        <ChevronRight className="h-4 w-4 shrink-0 text-stone-400 transition group-open:rotate-90" />
      </summary>
      <div className="mb-3 ml-12 rounded-2xl bg-stone-50 p-3 text-xs leading-relaxed text-stone-700">{children}</div>
    </details>
  );
}

function Essencial({ i }: { i: ImovelAnalisado }) {
  const e = i.entrada;
  const ocup = e.ocupacao ?? 'nao_informado';
  const ocupConhecida = ocup !== 'nao_informado' && ocup !== 'ocupado_nao_informado';
  const d = PREMISSAS.desocupacao.nao_informado;
  const abertas = (i.pracas ?? []).filter((p) => !p.encerrada);
  const matriculaOk = e.checklist?.matriculaConferida === 'sim';

  return (
    <section className={`${cartao} !py-2`}>
      <Linha Icone={DoorOpen} rotulo="Ocupação" valor={ocupConhecida ? ROTULO_OCUPACAO[ocup] : 'Não informada'} alerta={!ocupConhecida}>
        {ocupConhecida
          ? 'Informação do anúncio da Caixa.'
          : `A Caixa não diz. A conta já considera ${reaisCurto(d.custo.min)} a ${reaisCurto(d.custo.max)} e ${d.meses.min} a ${d.meses.max} meses para desocupar. Para saber: visite, pergunte na portaria ou ao leiloeiro.`}
      </Linha>
      {i.pracas && i.pracas.length > 0 && (
        <Linha
          Icone={CalendarClock}
          rotulo="Disputa"
          valor={abertas.length > 1 ? `1ª ${ddmm(abertas[0].data)} · 2ª ${ddmm(abertas[1].data)}` : abertas[0] ? ddmm(abertas[0].data) : 'Encerrada'}
        >
          <ul className="space-y-1">
            {i.pracas.map((p) => (
              <li key={p.nome} className={`flex justify-between ${p.encerrada ? 'text-stone-400 line-through' : ''}`}>
                <span>{p.nome} · {p.data}</span>
                <span className="font-medium">{reaisCurto(p.valor)}</span>
              </li>
            ))}
          </ul>
          {i.pracas.length > 1 && <p className="mt-1 text-stone-500">A nota usa o menor valor ainda disponível.</p>}
        </Linha>
      )}
      <Linha Icone={ScrollText} rotulo="Matrícula" valor={matriculaOk ? 'Conferida' : 'Não conferida'} alerta={!matriculaOk}>
        {matriculaOk ? 'Lida e sem problemas que impeçam a compra.' : 'Ainda não lemos a matrícula. Ela mostra penhoras, dívidas e processos: confira antes do lance.'}
      </Linha>
    </section>
  );
}

const CERTIDAO_IPTU = 'https://prefeitura.sp.gov.br/fazenda/w/servicos/certidoes/2407';

function Documentos({ i }: { i: ImovelAnalisado }) {
  const numero = i.numeroCaixa?.replace(/\D/g, '');
  if (!numero) return null;
  const botoes = [
    {
      Icone: FileText,
      rotulo: 'Edital',
      sub: 'Regras da venda',
      href: i.linkEdital ?? `https://venda-imoveis.caixa.gov.br/sistema/detalhe-imovel.asp?hdnimovel=${numero}`,
      doc: 'edital',
    },
    { Icone: ScrollText, rotulo: 'Matrícula', sub: 'Dono, penhoras', href: `https://venda-imoveis.caixa.gov.br/editais/matricula/SP/${numero}.pdf`, doc: 'matricula' },
    { Icone: Receipt, rotulo: 'IPTU', sub: 'Dívida na Prefeitura', href: CERTIDAO_IPTU, doc: 'iptu' },
  ];
  return (
    <section className={cartao}>
      <h2 className="font-semibold">Documentos</h2>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {botoes.map(({ Icone, rotulo, sub, href, doc }) => (
          <LinkRegistrado
            key={doc}
            evento="documento_aberto"
            dados={{ imovel: i.slug, documento: doc }}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center rounded-2xl bg-stone-50 px-1 py-3 text-center ring-1 ring-stone-200 active:bg-stone-100"
          >
            <Icone className="h-6 w-6 text-stone-800" strokeWidth={1.5} />
            <span className="mt-1.5 text-sm font-semibold">{rotulo}</span>
            <span className="text-[10px] leading-tight text-stone-500">{sub}</span>
          </LinkRegistrado>
        ))}
      </div>
      {!i.linkEdital && <p className="mt-2 text-[11px] text-stone-500">O edital abre no anúncio da Caixa, em &quot;Baixar edital e anexos&quot;.</p>}
    </section>
  );
}

type RegraDivida = 'comprador_ate_limite' | 'comprador_integral' | 'comprador' | 'caixa';

function Dividas({ i }: { i: ImovelAnalisado }) {
  const e = i.entrada;
  const teto = e.valorAvaliacao * PREMISSAS.limiteCondominioCompradorSobreAvaliacao;
  const itens: { nome: string; regra: RegraDivida; valor?: number; comoSaber: React.ReactNode }[] = [
    {
      nome: 'Condomínio',
      regra: e.condominioPagoPor ?? 'comprador_ate_limite',
      valor: e.dividaCondominio,
      comoSaber: <>Peça à administradora do prédio ou ao leiloeiro o valor atualizado.</>,
    },
    {
      nome: 'IPTU',
      regra: e.iptuPagoPor ?? 'comprador',
      valor: e.dividaIptu,
      comoSaber: (
        <>
          Tire a certidão de débitos no site da Prefeitura com o nº {i.inscricaoImobiliaria ? <b className="select-all">{i.inscricaoImobiliaria}</b> : 'do IPTU (no anúncio)'}. É grátis.
        </>
      ),
    },
  ];
  const quem = (r: RegraDivida) =>
    r === 'caixa' ? 'A Caixa paga' : r === 'comprador_ate_limite' ? 'Você paga até 10% da avaliação' : 'Você paga tudo';
  const piorCaso = (r: RegraDivida) => (r === 'caixa' ? 0 : r === 'comprador_ate_limite' ? teto : null);

  return (
    <section className={cartao}>
      <div className="flex items-center gap-2">
        <Receipt className="h-5 w-5 text-stone-700" strokeWidth={1.75} />
        <h2 className="font-semibold">Dívidas do imóvel</h2>
      </div>
      <ul className="mt-3 space-y-3">
        {itens.map((d) => {
          const pc = piorCaso(d.regra);
          const conhecida = d.valor !== undefined;
          return (
            <li key={d.nome} className="rounded-2xl bg-stone-50 p-3">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-semibold">{d.nome} atrasado</p>
                <p className={`text-xs font-medium ${d.regra === 'caixa' ? 'text-green-700' : pc === null ? 'text-red-700' : 'text-amber-800'}`}>{quem(d.regra)}</p>
              </div>
              <dl className="mt-2 space-y-1 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-500">Valor da dívida</dt>
                  <dd className="font-medium">{conhecida ? reaisCurto(d.valor!) : 'Não informado'}</dd>
                </div>
                {d.regra !== 'caixa' && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-stone-500">No pior caso você paga</dt>
                    <dd className={`font-medium ${pc === null ? 'text-red-700' : ''}`}>{pc === null ? 'Sem limite' : `até ${reaisCurto(pc)}`}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-500">Já está na conta?</dt>
                  <dd className="font-medium">{d.regra === 'caixa' ? 'Não precisa' : conhecida ? 'Sim' : 'Não, falta o valor'}</dd>
                </div>
              </dl>
              {d.regra !== 'caixa' && !conhecida && <p className="mt-2 text-xs text-stone-700"><b>Como saber:</b> {d.comoSaber}</p>}
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[11px] text-stone-500">A regra oficial está no edital. Descubra os valores antes do lance: dívida sem limite pode virar prejuízo.</p>
    </section>
  );
}

function PorQue({ a }: { a: ResultadoAnalise }) {
  return (
    <section className={cartao}>
      <div className="flex items-baseline justify-between">
        <h2 className="font-semibold">Por que {a.semaforo}</h2>
        <Link href="/como-calculamos" className="text-xs font-medium text-stone-500 underline">Como calculamos</Link>
      </div>
      <ul className="mt-4 space-y-4">
        {a.modulos.map((m) => (
          <li key={m.id}>
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-medium">{m.nome}</span>
              <span className="text-xs text-stone-500">
                <span className="font-semibold text-stone-900">{Math.round(m.score)}</span> × {Math.round(m.peso * 100)}% = {(m.score * m.peso).toFixed(1).replace('.', ',')}
              </span>
            </div>
            <div className="mt-1.5 h-2 rounded-full bg-stone-100">
              <div className={`h-2 rounded-full ${corBarra(m.score)}`} style={{ width: `${Math.max(3, m.score)}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 rounded-2xl bg-stone-50 px-3 py-2 text-xs text-stone-700">
        {(() => {
          const pior = [...a.modulos].sort((x, y) => y.peso * (100 - y.score) - x.peso * (100 - x.score))[0];
          return <>O que mais pesa: <b>{pior.nome.toLowerCase()}</b>. </>;
        })()}
        Soma <b>{num(a.scoreMedia)}</b> = {semaforoDoScore(a.scoreMedia)}
        {a.eliminatorias.length
          ? '. Mas há problema eliminatório: vira E.'
          : a.travaAplicada
            ? `. Limitado a ${a.semaforo}: o preço pedido não compensa.`
            : '.'}
      </p>
    </section>
  );
}

export default async function PaginaImovel({ params }: { params: Promise<{ slug: string }> }) {
  const i = imovelPorSlug((await params).slug);
  if (!i) notFound();
  const a = i.analise;
  const e = i.entrada;
  const lim = a.lanceRecomendado;
  const acimaDoLimite = lim !== null && lim < e.valorMinimo;

  return (
    <main className="min-h-screen bg-stone-100 pb-36">
      <RegistrarVisita slug={i.slug} semaforo={a.semaforo} />

      <div className="relative mx-auto h-72 max-w-3xl sm:mt-6 sm:overflow-hidden sm:rounded-3xl">
        <FotoImovel fotos={i.fotos} titulo={i.titulo} tipo={i.tipo} indice={IMOVEIS.findIndex((x) => x.slug === i.slug)} />
        <Link href="/" aria-label="Voltar para a lista" className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-sm">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        {i.exemplo && <span className="absolute right-4 top-4 rounded-full bg-black/50 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">Exemplo</span>}
      </div>

      <article className="relative mx-auto -mt-6 max-w-3xl space-y-3 rounded-t-3xl bg-stone-100 px-4 pt-5 sm:mt-0">
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">{i.titulo}</h1>
          <p className="mt-0.5 text-sm text-stone-500">
            {i.bairro} · {num(e.areaPrivativaM2)} m²
            {i.quartos !== undefined && ` · ${i.quartos} ${i.quartos === 1 ? 'quarto' : 'quartos'}`}
            {i.vagas ? ` · ${i.vagas} ${i.vagas === 1 ? 'vaga' : 'vagas'}` : ''}
          </p>
        </header>

        {/* Resumo */}
        <section className={cartao}>
          <div className="flex items-center gap-4">
            <SeloSemaforo letra={a.semaforo} rotulo={a.rotulo} tamanho="lg" />
            <div className="min-w-0">
              <p className="text-lg font-semibold leading-tight">{ROTULO_CURTO[a.semaforo]}</p>
              <p className="mt-0.5 text-sm text-stone-600">{manchete(a, e.valorMinimo)}</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-stone-50 p-3">
              <p className="text-[11px] text-stone-500">Preço mínimo</p>
              <p className="text-lg font-bold">{reaisCurto(e.valorMinimo)}</p>
              <p className="text-[11px] text-stone-500">{pct(a.desconto)} abaixo da avaliação</p>
            </div>
            <div className={`rounded-2xl p-3 ${acimaDoLimite || lim === null ? 'bg-amber-50' : 'bg-green-50'}`}>
              <p className="text-[11px] text-stone-500">Seu limite no leilão</p>
              <p className={`text-lg font-bold ${acimaDoLimite || lim === null ? 'text-amber-800' : 'text-green-800'}`}>{lim === null ? 'Não dê lance' : reaisCurto(lim)}</p>
              <p className="text-[11px] text-stone-500">Pare aqui no lance a lance</p>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-stone-500">
            Confiança {a.confianca === 'alta' ? 'alta' : a.confianca === 'media' ? 'média' : 'baixa'}
            {a.confianca !== 'alta' && ': há itens estimados, veja abaixo'}.
          </p>
        </section>

        <Documentos i={i} />
        <Essencial i={i} />
        <Dividas i={i} />
        <PorQue a={a} />

        <AnaliseCompleta slug={i.slug}>
          <div className="space-y-3">
            <PontosAtencao avisos={a.avisos} slug={i.slug} />
            <SecaoConta a={a} slug={i.slug} />
          </div>
        </AnaliseCompleta>

        {(i.descricao || i.endereco) && (
          <details className={`group ${cartao}`}>
            <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">
              Endereço e descrição
              <ChevronRight className="h-4 w-4 text-stone-400 transition group-open:rotate-90" />
            </summary>
            <div className="mt-3 space-y-2 text-sm text-stone-700">
              {i.endereco && <p>{i.endereco}</p>}
              {i.descricao && <p className="text-stone-600">{i.descricao}</p>}
              {i.numeroCaixa && <p className="text-xs text-stone-500">Nº na Caixa: {i.numeroCaixa}</p>}
            </div>
          </details>
        )}

        <p className="px-1 pt-1 text-[11px] text-stone-400">
          Análise automática. Não substitui o edital, a matrícula nem um advogado.
        </p>
      </article>

      <BarraInteresse slug={i.slug} titulo={i.titulo} lanceMaximo={lim} />
    </main>
  );
}

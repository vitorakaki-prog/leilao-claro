import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BedDouble, Building2, CalendarClock, Car, ExternalLink, Ruler } from 'lucide-react';
import { IMOVEIS_PUBLICADOS as IMOVEIS, imovelPorSlug } from '@/data/imoveis';
import { ROTULO_CURTO } from '@/engine/analisar';
import { brl, num, pct } from '@/engine/formatar';
import { ROTULO_OCUPACAO } from '@/engine/ocupacao';
import type { Aviso } from '@/engine/tipos';
import { FotoImovel, SeloSemaforo } from '@/components/vitrine/ui';
import { BarraInteresse } from '@/components/vitrine/TenhoInteresse';
import { AnaliseCompleta, ChecklistLance, RegistrarVisita, SecaoConta } from '@/components/vitrine/AnaliseCompleta';

export function generateStaticParams() {
  return IMOVEIS.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const i = imovelPorSlug((await params).slug);
  return i ? { title: i.titulo, description: i.analise.veredito } : {};
}

const corBarra = (s: number) => (s >= 80 ? 'bg-green-600' : s >= 65 ? 'bg-green-400' : s >= 50 ? 'bg-yellow-400' : s >= 35 ? 'bg-orange-400' : 'bg-red-500');
const ICONE: Record<Aviso['tipo'], string> = { eliminatoria: '🚫', atencao: '⚠️', positiva: '✅' };

const semPrefixo = (v: string) => {
  const t = v.replace(/^[A-E] — [^:]+: /, '');
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export default async function PaginaImovel({ params }: { params: Promise<{ slug: string }> }) {
  const i = imovelPorSlug((await params).slug);
  if (!i) notFound();
  const a = i.analise;
  const e = i.entrada;
  const atencao = a.avisos.filter((x) => x.tipo !== 'positiva');
  const positivos = a.avisos.filter((x) => x.tipo === 'positiva');
  const checklist = [
    ...atencao.filter((x) => x.tipo === 'atencao').map((x) => x.acao),
    'Leia o edital inteiro, principalmente as regras de pagamento e de despesas.',
    'Confirme condomínio e IPTU atrasados com a administradora e a Prefeitura.',
    'Visite o endereço e veja o estado do prédio e da rua.',
  ].filter((v, n, arr) => arr.indexOf(v) === n);

  return (
    <main className="min-h-screen bg-stone-100 pb-40">
      <RegistrarVisita slug={i.slug} semaforo={a.semaforo} />
      <div className="relative mx-auto h-80 max-w-3xl sm:mt-6 sm:overflow-hidden sm:rounded-3xl">
        <FotoImovel fotos={i.fotos} titulo={i.titulo} tipo={i.tipo} indice={IMOVEIS.findIndex((x) => x.slug === i.slug)} />
        <Link href="/" aria-label="Voltar para a lista" className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-sm">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="absolute bottom-10 left-4">
          <SeloSemaforo letra={a.semaforo} rotulo={ROTULO_CURTO[a.semaforo]} />
        </div>
        {i.exemplo && <span className="absolute right-4 top-4 rounded-full bg-black/50 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">Imóvel de exemplo</span>}
      </div>

      <article className="relative mx-auto -mt-6 max-w-3xl space-y-4 rounded-t-3xl bg-stone-100 px-4 pt-6 sm:mt-0">
        {/* Cabeçalho */}
        <section>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">{i.titulo}</h1>
          <p className="text-sm text-stone-500">{i.bairro}, {i.cidade}</p>
          {i.dataDisputa && (
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-3 py-1.5 text-xs font-medium text-white">
              <CalendarClock className="h-3.5 w-3.5" /> Disputa em {i.dataDisputa}
            </p>
          )}
          <div className="mt-4 grid grid-cols-4 gap-2 text-center text-xs text-stone-600">
            {[
              { Icone: Ruler, texto: `${num(e.areaPrivativaM2)} m²` },
              { Icone: BedDouble, texto: i.quartos === undefined ? '—' : `${i.quartos} ${i.quartos === 1 ? 'quarto' : 'quartos'}` },
              { Icone: Car, texto: i.vagas === undefined ? '—' : `${i.vagas} ${i.vagas === 1 ? 'vaga' : 'vagas'}` },
              { Icone: Building2, texto: i.tipo },
            ].map(({ Icone, texto }) => (
              <div key={texto} className="rounded-2xl bg-white px-1 py-3 ring-1 ring-stone-200/70">
                <Icone className="mx-auto mb-1 h-5 w-5 text-stone-700" strokeWidth={1.5} />
                {texto}
              </div>
            ))}
          </div>
        </section>

        {/* Preço */}
        <section className="grid grid-cols-2 gap-3">
          <div className="rounded-3xl bg-white p-4 ring-1 ring-stone-200/70">
            <p className="text-xs text-stone-500">Preço mínimo</p>
            <p className="text-xl font-semibold">{brl(e.valorMinimo)}</p>
            <p className="mt-1 text-xs text-green-700">{pct(a.desconto)} abaixo da avaliação</p>
          </div>
          <div className="rounded-3xl bg-white p-4 ring-1 ring-stone-200/70">
            <p className="text-xs text-stone-500">Avaliação da Caixa</p>
            <p className="text-xl font-semibold">{brl(e.valorAvaliacao)}</p>
            <p className="mt-1 text-xs text-stone-500">{ROTULO_OCUPACAO[e.ocupacao ?? 'nao_informado']}</p>
          </div>
        </section>

        {/* Veredito */}
        <section className="rounded-3xl bg-white p-5 ring-1 ring-stone-200/70">
          <div className="flex items-center gap-4">
            <SeloSemaforo letra={a.semaforo} rotulo={a.rotulo} tamanho="lg" />
            <div>
              <p className="text-xs text-stone-500">Nota {Math.round(a.score)} de 100</p>
              <p className="text-lg font-semibold leading-snug">{a.rotulo}</p>
            </div>
          </div>
          <p className="mt-4 text-[15px] leading-relaxed text-stone-700">{semPrefixo(a.veredito)}</p>
          {a.travaAplicada && <p className="mt-2 text-xs text-stone-500">Pela média das notas seria {Math.round(a.scoreMedia)}. {a.travaAplicada}</p>}
          <p className="mt-4 rounded-2xl bg-stone-50 px-3 py-2 text-xs text-stone-700">
            <span className="font-semibold">Confiança {a.confianca === 'alta' ? 'alta' : a.confianca === 'media' ? 'média' : 'baixa'}.</span> {a.explicacaoConfianca}
          </p>
        </section>

        {/* Por que */}
        <section className="rounded-3xl bg-white p-5 ring-1 ring-stone-200/70">
          <h2 className="font-semibold">Por que essa nota</h2>
          <ul className="mt-4 space-y-4">
            {a.modulos.map((m) => (
              <li key={m.id}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{m.nome}</span>
                  <span className="font-semibold">{Math.round(m.score)}</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-stone-100">
                  <div className={`h-2 rounded-full ${corBarra(m.score)}`} style={{ width: `${Math.max(3, m.score)}%` }} />
                </div>
                <p className="mt-1.5 text-xs text-stone-600">{m.resumo}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Sobre */}
        {i.descricao && (
          <section className="rounded-3xl bg-white p-5 ring-1 ring-stone-200/70">
            <h2 className="font-semibold">Sobre o imóvel</h2>
            <p className="mt-2 text-sm text-stone-700">{i.descricao}</p>
            {(i.endereco || i.numeroCaixa) && (
              <dl className="mt-3 space-y-1 text-xs text-stone-600">
                {i.endereco && <div><dt className="inline font-medium text-stone-800">Endereço: </dt><dd className="inline">{i.endereco}</dd></div>}
                {i.numeroCaixa && <div><dt className="inline font-medium text-stone-800">Nº do imóvel na Caixa: </dt><dd className="inline">{i.numeroCaixa}</dd></div>}
              </dl>
            )}
            {i.linkAnuncio && (
              <a href={i.linkAnuncio} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-medium underline">
                Ver anúncio original <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </section>
        )}

        {/* Só para quem entrou */}
        <AnaliseCompleta slug={i.slug}>
          <div className="space-y-4">
            {/* Atenção */}
            {(atencao.length > 0 || positivos.length > 0) && (
              <section className="rounded-3xl bg-white p-5 ring-1 ring-stone-200/70">
                <h2 className="font-semibold">Pontos de atenção</h2>
                <ul className="mt-3 space-y-4">
                  {[...atencao, ...positivos].map((x) => (
                    <li key={x.id} className="flex gap-3 text-sm">
                      <span aria-hidden>{ICONE[x.tipo]}</span>
                      <div>
                        <p className="font-medium">{x.titulo}</p>
                        <p className="text-xs text-stone-600">{x.motivo}</p>
                        {x.tipo !== 'positiva' && <p className="mt-0.5 text-xs text-stone-900"><span className="font-medium">O que fazer:</span> {x.acao}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <SecaoConta a={a} slug={i.slug} />
            <ChecklistLance slug={i.slug} itens={checklist} />
          </div>
        </AnaliseCompleta>

        <p className="px-1 text-[11px] text-stone-400">
          Análise automática (premissas versão {a.versaoPremissas}). Não substitui a leitura do edital e da matrícula nem a orientação de um advogado.{' '}
          <Link href="/como-funciona" className="underline">Como funciona</Link>
        </p>
      </article>

      <BarraInteresse slug={i.slug} titulo={i.titulo} lanceMaximo={a.lanceRecomendado} />
    </main>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Ban, DoorOpen, MapPin, Scale, TrendingUp } from 'lucide-react';
import { FAIXAS_SEMAFORO, PESOS } from '@/engine/analisar';
import { regua } from '@/engine/financeiro';
import { pct } from '@/engine/formatar';
import { PREMISSAS } from '@/engine/premissas';
import { SELIC_PADRAO } from '@/data/imoveis';
import { COR_SEMAFORO } from '@/components/vitrine/ui';

export const metadata: Metadata = {
  title: 'Como calculamos a nota',
  description: 'O método por trás da nota de A a E de cada imóvel, em linguagem simples.',
};

const Cartao = ({ children }: { children: React.ReactNode }) => (
  <section className="rounded-3xl bg-white p-5 ring-1 ring-stone-200/70">{children}</section>
);

export default function ComoCalculamos() {
  const { rendaFixa, exigido } = regua(SELIC_PADRAO);
  const d = PREMISSAS.desocupacao;
  const partes = [
    {
      Icone: TrendingUp,
      nome: 'Financeiro',
      peso: PESOS.financeiro,
      pergunta: 'O dinheiro rende mais do que deixar na renda fixa?',
      como: `Todos os custos até vender, contra a renda fixa (${pct(rendaFixa)} ao ano depois do IR). Bom a partir de ${pct(exigido)} ao ano.`,
    },
    {
      Icone: Scale,
      nome: 'Jurídico',
      peso: PESOS.juridico,
      pergunta: 'Existe algum problema que pode fazer você perder o imóvel ou o dinheiro?',
      como: '100 com a matrícula conferida e limpa. Perde pontos com penhora, dívidas e leilão judicial.',
    },
    {
      Icone: DoorOpen,
      nome: 'Ocupação',
      peso: PESOS.ocupacao,
      pergunta: 'Tem alguém morando? Quanto custa e quanto demora para sair?',
      como: `Vazio 100 · antigo dono 55 · inquilino 40 · não informado 30 · sem contrato 20 · invadido 5.`,
    },
    {
      Icone: MapPin,
      nome: 'Localização',
      peso: PESOS.localizacao,
      pergunta: 'O bairro facilita revender?',
      como: 'Bairros mais procurados vendem mais rápido: nota de 20 a 90.',
    },
  ];

  return (
    <main className="mx-auto min-h-screen max-w-md px-4 pb-12 pt-5">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-stone-600">
        <ArrowLeft className="h-4 w-4" /> Imóveis
      </Link>
      <h1 className="mt-4 text-2xl font-bold tracking-tight">Como calculamos a nota</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-stone-700">
        Quatro perguntas, cada uma com um peso. A soma vira uma nota de 0 a 100 e uma letra de A a E.
      </p>

      <div className="mt-6 space-y-3">
        {partes.map(({ Icone, nome, peso, pergunta, como }) => (
          <Cartao key={nome}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icone className="h-5 w-5 text-stone-700" strokeWidth={1.75} />
                <h2 className="font-semibold">{nome}</h2>
              </div>
              <span className="rounded-full bg-stone-900 px-2.5 py-1 text-xs font-semibold text-white">{Math.round(peso * 100)}% da nota</span>
            </div>
            <p className="mt-2 text-sm font-medium text-stone-800">{pergunta}</p>
            <p className="mt-1 text-sm text-stone-600">{como}</p>
          </Cartao>
        ))}
      </div>

      <h2 className="mt-8 text-lg font-bold">Da nota para a letra</h2>
      <div className="mt-3 space-y-1.5">
        {FAIXAS_SEMAFORO.map((f, n) => {
          const teto = n === 0 ? 100 : FAIXAS_SEMAFORO[n - 1].minimo - 1;
          return (
            <div key={f.letra} className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2 ring-1 ring-stone-200/70">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold ${COR_SEMAFORO[f.letra].fundo} ${COR_SEMAFORO[f.letra].texto}`}>{f.letra}</span>
              <span className="flex-1 text-sm">{f.rotulo}</span>
              <span className="text-xs text-stone-500">{f.minimo} a {teto}</span>
            </div>
          );
        })}
      </div>

      <h2 className="mt-8 text-lg font-bold">Duas regras que passam por cima da soma</h2>
      <div className="mt-3 space-y-3">
        <Cartao>
          <div className="flex items-center gap-2">
            <Ban className="h-5 w-5 text-red-600" strokeWidth={1.75} />
            <h3 className="font-semibold">Problema eliminatório = E</h3>
          </div>
          <p className="mt-1 text-sm text-stone-600">
            Usucapião, bem de família, fraude ou penhora trabalhista: podem tirar o imóvel de você.
          </p>
        </Cartao>
        <Cartao>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-stone-700" strokeWidth={1.75} />
            <h3 className="font-semibold">Preço que não compensa = no máximo C</h3>
          </div>
          <p className="mt-1 text-sm text-stone-600">
            Imóvel bom pode ser mau negócio pelo preço. Se dá prejuízo, no máximo D.
          </p>
        </Cartao>
      </div>

      <h2 className="mt-8 text-lg font-bold">Certeza ou estimativa</h2>
      <p className="mt-2 text-sm text-stone-700">
        Cada número da conta tem uma etiqueta: <b>confirmado</b>, <b>informado</b> ou <b>estimado</b>. Testamos tudo em três cenários: pessimista, realista e otimista.
      </p>

      <p className="mt-8 text-xs text-stone-500">
        Não substitui o edital, a matrícula nem um advogado.
      </p>
    </main>
  );
}

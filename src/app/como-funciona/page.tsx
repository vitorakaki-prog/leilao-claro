import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { GuiaInterativo } from '@/components/GuiaInterativo';

export const metadata: Metadata = {
  title: 'Como funciona',
  description: 'Como comprar um imóvel de leilão, passo a passo, e como o LeilãoClaro ajuda.',
};

const GLOSSARIO: [string, string][] = [
  ['Valor de avaliação', 'Quanto a Caixa estima que o imóvel vale.'],
  ['Valor mínimo', 'O menor preço aceito naquela rodada.'],
  ['Edital', 'Documento com as regras da venda.'],
  ['Matrícula', 'Registro do imóvel no cartório: donos, dívidas e processos.'],
  ['ITBI', 'Imposto pago na compra. Em São Paulo, 3%.'],
  ['Desocupação', 'Tirar quem mora no imóvel, por acordo ou na Justiça.'],
  ['Selic', 'Juros básicos. O imóvel precisa render bem mais que ela para compensar o risco.'],
];

export default function ComoFunciona() {
  return (
    <main className="mx-auto min-h-screen max-w-md px-4 pb-12 pt-5">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-stone-600">
        <ArrowLeft className="h-4 w-4" /> Imóveis
      </Link>
      <h1 className="mt-4 text-sm font-semibold text-stone-500">Como funciona</h1>

      <div className="mt-3">
        <GuiaInterativo />
      </div>

      <details className="group mt-10 rounded-3xl bg-white p-5 ring-1 ring-stone-200/70">
        <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
          Palavras que aparecem no caminho
          <ChevronDown className="h-5 w-5 transition group-open:rotate-180" />
        </summary>
        <dl className="mt-3 space-y-2.5 text-sm">
          {GLOSSARIO.map(([termo, def]) => (
            <div key={termo}>
              <dt className="font-medium">{termo}</dt>
              <dd className="text-stone-600">{def}</dd>
            </div>
          ))}
        </dl>
      </details>
    </main>
  );
}

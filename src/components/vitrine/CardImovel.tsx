import Link from 'next/link';
import { BedDouble, Car, Ruler } from 'lucide-react';
import type { ImovelAnalisado } from '@/data/imoveis';
import { ROTULO_CURTO } from '@/engine/analisar';
import { brl, num, pct } from '@/engine/formatar';
import { FotoImovel, SeloSemaforo, reaisCurto } from './ui';

export function CardImovel({ imovel, indice }: { imovel: ImovelAnalisado; indice: number }) {
  const a = imovel.analise;
  const e = imovel.entrada;
  const lm = a.lanceRecomendado;
  return (
    <Link href={`/imovel/${imovel.slug}`} className="group block overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/70 transition hover:shadow-md">
      <div className="relative h-56">
        <FotoImovel fotos={imovel.fotos} titulo={imovel.titulo} tipo={imovel.tipo} indice={indice} />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute left-3 top-3">
          <SeloSemaforo letra={a.semaforo} rotulo={ROTULO_CURTO[a.semaforo]} />
        </div>
        {imovel.exemplo && <span className="absolute right-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">Exemplo</span>}
        <div className="absolute inset-x-4 bottom-3 flex items-end justify-between text-white">
          <div>
            <p className="text-[11px] opacity-80">Preço mínimo</p>
            <p className="text-xl font-semibold leading-tight">{brl(e.valorMinimo)}</p>
          </div>
          <span className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-medium backdrop-blur">{pct(a.desconto)} abaixo da avaliação</span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-stone-900">{imovel.titulo}</h3>
        <p className="text-sm text-stone-500">{imovel.bairro}, {imovel.cidade}{imovel.dataDisputa && <span className="font-medium text-stone-700"> · Disputa {imovel.dataDisputa.split(' ')[0].slice(0, 5)}</span>}</p>
        <div className="mt-3 flex gap-4 text-xs text-stone-600">
          <span className="flex items-center gap-1"><Ruler className="h-3.5 w-3.5" />{num(e.areaPrivativaM2)} m²</span>
          {imovel.quartos !== undefined && <span className="flex items-center gap-1"><BedDouble className="h-3.5 w-3.5" />{imovel.quartos} {imovel.quartos === 1 ? 'quarto' : 'quartos'}</span>}
          {imovel.vagas !== undefined && <span className="flex items-center gap-1"><Car className="h-3.5 w-3.5" />{imovel.vagas} {imovel.vagas === 1 ? 'vaga' : 'vagas'}</span>}
        </div>
        <div className="mt-3 flex items-center justify-between rounded-2xl bg-stone-50 px-3 py-2 text-sm">
          <span className="text-stone-600">Lance máximo recomendado</span>
          <span className="font-semibold text-stone-900">{lm === null ? 'não recomendado' : reaisCurto(lm)}</span>
        </div>
      </div>
    </Link>
  );
}

'use client';

import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { ImovelAnalisado } from '@/data/imoveis';
import { normalizarBairro } from '@/engine/localizacao';
import { CardImovel } from './CardImovel';
import { registrar } from '@/lib/analytics';

type Filtro = { id: string; rotulo: string; aplica: (i: ImovelAnalisado) => boolean };

const FILTROS: Filtro[] = [
  { id: 'boas', rotulo: 'Boas oportunidades (A e B)', aplica: (i) => i.analise.semaforo === 'A' || i.analise.semaforo === 'B' },
  { id: 'ate250', rotulo: 'Até R$ 250 mil', aplica: (i) => i.entrada.valorMinimo <= 250_000 },
  { id: 'desocupados', rotulo: 'Desocupados', aplica: (i) => i.entrada.ocupacao === 'desocupado' },
  { id: 'apto', rotulo: 'Apartamentos', aplica: (i) => i.tipo === 'Apartamento' },
  { id: 'casa', rotulo: 'Casas', aplica: (i) => i.tipo === 'Casa' },
];

export function Vitrine({ imoveis }: { imoveis: ImovelAnalisado[] }) {
  const [busca, setBusca] = useState('');
  const [ativos, setAtivos] = useState<string[]>([]);

  const lista = useMemo(() => {
    const termo = normalizarBairro(busca);
    return imoveis
      .filter((i) => !termo || normalizarBairro(`${i.bairro} ${i.titulo}`).includes(termo))
      .filter((i) => ativos.every((id) => FILTROS.find((f) => f.id === id)!.aplica(i)))
      .sort((a, b) => b.analise.score - a.analise.score);
  }, [imoveis, busca, ativos]);

  const alternar = (id: string) => {
    registrar('filtro_tocado', { filtro: id, ligado: !ativos.includes(id) });
    setAtivos((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));
  };

  return (
    <>
      <div className="flex items-center gap-2 rounded-full bg-white px-4 py-3 shadow-sm ring-1 ring-stone-200/70">
        <Search className="h-4 w-4 text-stone-400" />
        <input value={busca} onChange={(e) => setBusca(e.target.value)} onBlur={() => busca && registrar('busca_feita', { termo: busca, resultados: lista.length })} placeholder="Buscar por bairro" className="w-full bg-transparent text-sm outline-none placeholder:text-stone-400" />
        {busca && <button onClick={() => setBusca('')} aria-label="Limpar busca"><X className="h-4 w-4 text-stone-400" /></button>}
      </div>

      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {FILTROS.map((f) => {
          const on = ativos.includes(f.id);
          return (
            <button
              key={f.id}
              onClick={() => alternar(f.id)}
              aria-pressed={on}
              className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${on ? 'bg-stone-900 text-white' : 'bg-white text-stone-700 ring-1 ring-stone-200'}`}
            >
              {f.rotulo}
              {on && <X className="ml-1.5 inline h-3.5 w-3.5" />}
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-sm text-stone-500">
        {lista.length} {lista.length === 1 ? 'imóvel' : 'imóveis'}, do mais recomendado ao menos recomendado
      </p>

      {lista.length ? (
        <ul className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lista.map((i) => (
            <li key={i.slug}>
              <CardImovel imovel={i} indice={imoveis.indexOf(i)} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-3xl bg-white p-6 text-center text-sm text-stone-600 ring-1 ring-stone-200/70">
          Nenhum imóvel com esses filtros.{' '}
          <button className="font-medium text-stone-900 underline" onClick={() => { setAtivos([]); setBusca(''); }}>Limpar filtros</button>
        </div>
      )}
    </>
  );
}

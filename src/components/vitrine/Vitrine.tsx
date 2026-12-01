'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import type { ImovelAnalisado } from '@/data/imoveis';
import { normalizarBairro } from '@/engine/localizacao';
import { registrar } from '@/lib/analytics';
import { CardImovel } from './CardImovel';
import { Alertas } from './Alertas';
import { aplicar, FILTROS_VAZIOS, OPCOES, semFiltro, type Filtros } from './filtros';

/** Filtro em pílula: um select nativo (bom no celular) com aparência de botão. */
function Pilula<K extends keyof Filtros>({ k, valor, onChange }: { k: K; valor: Filtros[K]; onChange: (v: Filtros[K]) => void }) {
  const ativo = valor !== FILTROS_VAZIOS[k];
  const rotulo = OPCOES[k].find((o) => o.v === valor)!.r;
  return (
    <label className={`relative flex shrink-0 items-center gap-1 rounded-full px-4 py-2 text-sm ${ativo ? 'bg-stone-900 text-white' : 'bg-white text-stone-700 ring-1 ring-stone-200'}`}>
      {rotulo}
      <ChevronDown className="h-3.5 w-3.5 opacity-70" />
      <select
        aria-label={k === 'zona' ? 'Região' : k === 'valor' ? 'Faixa de valor' : 'Nota'}
        className="absolute inset-0 cursor-pointer opacity-0"
        value={valor}
        onChange={(e) => onChange(e.target.value as Filtros[K])}
      >
        {OPCOES[k].map((o) => (
          <option key={o.v} value={o.v}>{o.r}</option>
        ))}
      </select>
    </label>
  );
}

export function Vitrine({ imoveis }: { imoveis: ImovelAnalisado[] }) {
  const [busca, setBusca] = useState('');
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_VAZIOS);

  const lista = useMemo(() => {
    const termo = normalizarBairro(busca);
    return imoveis
      .filter((i) => !termo || normalizarBairro(`${i.bairro} ${i.titulo} ${i.zona}`).includes(termo))
      .filter((i) => aplicar(i, filtros))
      .sort((a, b) => b.analise.score - a.analise.score);
  }, [imoveis, busca, filtros]);

  function mudar<K extends keyof Filtros>(k: K, v: Filtros[K]) {
    registrar('filtro_usado', { filtro: k, valor: v });
    setFiltros((f) => ({ ...f, [k]: v }));
  }

  const limpar = () => {
    setFiltros(FILTROS_VAZIOS);
    setBusca('');
  };

  return (
    <>
      <div className="flex items-center gap-2 rounded-full bg-white px-4 py-3 shadow-sm ring-1 ring-stone-200/70">
        <Search className="h-4 w-4 text-stone-400" />
        <input value={busca} onChange={(e) => setBusca(e.target.value)} onBlur={() => busca && registrar('busca_feita', { termo: busca, resultados: lista.length })} placeholder="Buscar por bairro" className="w-full bg-transparent text-sm outline-none placeholder:text-stone-400" />
        {busca && <button onClick={() => setBusca('')} aria-label="Limpar busca"><X className="h-4 w-4 text-stone-400" /></button>}
      </div>

      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        <Pilula k="zona" valor={filtros.zona} onChange={(v) => mudar('zona', v)} />
        <Pilula k="valor" valor={filtros.valor} onChange={(v) => mudar('valor', v)} />
        <Pilula k="nota" valor={filtros.nota} onChange={(v) => mudar('nota', v)} />
        {(!semFiltro(filtros) || busca) && (
          <button onClick={limpar} className="shrink-0 px-2 text-sm font-medium text-stone-600 underline">Limpar</button>
        )}
      </div>

      <p className="mt-4 text-sm text-stone-500">
        {lista.length} {lista.length === 1 ? 'imóvel' : 'imóveis'}, do mais recomendado ao menos recomendado
      </p>

      {lista.length ? (
        <ul className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lista.map((i, n) => (
            <li key={i.slug} className="contents">
              <div><CardImovel imovel={i} indice={imoveis.indexOf(i)} /></div>
              {n === Math.min(1, lista.length - 1) && (
                <div className="sm:col-span-2 lg:col-span-3"><Alertas filtrosAtuais={filtros} /></div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 space-y-4">
          <div className="rounded-3xl bg-white p-6 text-center text-sm text-stone-600 ring-1 ring-stone-200/70">
            Nenhum imóvel com esses filtros agora.{' '}
            <button className="font-medium text-stone-900 underline" onClick={limpar}>Limpar filtros</button>
          </div>
          <Alertas filtrosAtuais={filtros} />
        </div>
      )}
    </>
  );
}

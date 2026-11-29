'use client';

import { useState } from 'react';
import type { ResultadoAnalise } from '@/engine/analisar';
import { brl, pct } from '@/engine/formatar';
import type { Cenario, Origem } from '@/engine/tipos';
import { registrar } from '@/lib/analytics';

const ORIGEM: Record<Origem, string> = { confirmado: 'confirmado', informado: 'informado', estimado: 'estimado' };
const COR_ORIGEM: Record<Origem, string> = { confirmado: 'bg-green-50 text-green-700', informado: 'bg-sky-50 text-sky-700', estimado: 'bg-stone-100 text-stone-600' };
const NOMES: Record<Cenario, string> = { pessimista: 'Pessimista', realista: 'Realista', otimista: 'Otimista' };
const DESCRICAO: Record<Cenario, string> = {
  pessimista: 'Venda por 85% da avaliação, custos 30% acima do previsto, prazo mais longo.',
  realista: 'Venda por 95% da avaliação, custos 10% acima do previsto, prazo médio.',
  otimista: 'Venda por 105% da avaliação, custos como previsto, prazo mais curto.',
};

export function ContaCompleta({ a, slug }: { a: ResultadoAnalise; slug?: string }) {
  const [cen, setCen] = useState<Cenario>('realista');
  const f = a.financeiro;
  const c = f.cenarios[cen];
  return (
    <div>
      <div className="grid grid-cols-3 gap-2 rounded-2xl bg-stone-100 p-1">
        {(Object.keys(NOMES) as Cenario[]).map((k) => (
          <button key={k} onClick={() => { setCen(k); registrar('cenario_trocado', { imovel: slug, cenario: k }); }} aria-pressed={cen === k} className={`rounded-xl px-2 py-2 text-center ${cen === k ? 'bg-white shadow-sm' : ''}`}>
            <span className="block text-xs text-stone-500">{NOMES[k]}</span>
            <span className="block text-sm font-semibold">{pct(f.cenarios[k].roiAnual)} ao ano</span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-stone-500">{DESCRICAO[cen]}</p>
      <dl className="mt-3 divide-y divide-stone-100 text-sm">
        <Linha rotulo="Lance" valor={brl(c.lance)} />
        {c.linhasCusto.map((l) => (
          <div key={l.id} className="flex justify-between gap-3 py-2.5">
            <dt>
              {l.rotulo} <span className={`ml-1 rounded px-1.5 py-0.5 text-[10px] ${COR_ORIGEM[l.origem]}`}>{ORIGEM[l.origem]}</span>
              <span className="mt-0.5 block text-xs text-stone-500">{l.explicacao}</span>
            </dt>
            <dd className="whitespace-nowrap">{brl(l.valor)}</dd>
          </div>
        ))}
        <Linha rotulo={`Margem do cenário (custos × ${String(c.multiplicadorCustos).replace('.', ',')})`} valor={`+ ${brl(c.custosAjustados - c.subtotalCustos)}`} fraco />
        <Linha rotulo="Custo total" valor={brl(c.custoTotal)} forte />
        <Linha rotulo="Venda" valor={brl(c.valorVenda)} />
        <Linha rotulo="Corretagem (6%)" valor={`− ${brl(c.corretagem)}`} />
        <Linha rotulo="Imposto de renda (estimado)" valor={`− ${brl(c.ir)}`} />
        <Linha rotulo="Lucro" valor={brl(c.lucro)} forte />
        <Linha rotulo={`Retorno em ${c.meses} meses`} valor={pct(c.roiPeriodo)} />
        <Linha rotulo="Retorno ao ano" valor={pct(c.roiAnual)} forte />
      </dl>
    </div>
  );
}

function Linha({ rotulo, valor, forte, fraco }: { rotulo: string; valor: string; forte?: boolean; fraco?: boolean }) {
  return (
    <div className={`flex justify-between gap-3 py-2.5 ${forte ? 'font-semibold' : ''} ${fraco ? 'text-stone-500' : ''}`}>
      <dt>{rotulo}</dt>
      <dd className="whitespace-nowrap">{valor}</dd>
    </div>
  );
}

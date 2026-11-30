'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, FileCheck2, Gavel, Heart, KeyRound, Landmark, Timer } from 'lucide-react';
import { registrar } from '@/lib/analytics';
import { FAIXAS_SEMAFORO } from '@/engine/analisar';
import { Ilustracao } from './vitrine/Ilustracao';
import { COR_SEMAFORO, SeloSemaforo } from './vitrine/ui';

interface Passo {
  titulo: string;
  texto: string;
  Visual: () => React.ReactElement;
}

const Caixa = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-2xl bg-white p-3 shadow-sm ring-1 ring-stone-200/70 ${className}`}>{children}</div>
);

const PASSOS: Passo[] = [
  {
    titulo: 'Escolha um imóvel',
    texto: 'Todos os imóveis já vêm analisados. A nota de A a E resume, num olhar, se vale a pena.',
    Visual: () => (
      <div className="w-60 overflow-hidden rounded-3xl bg-white shadow-md ring-1 ring-stone-200/70">
        <div className="relative h-28">
          <Ilustracao tipo="Apartamento" indice={0} />
          <div className="absolute left-2 top-2 scale-90 origin-top-left"><SeloSemaforo letra="A" rotulo="Oportunidade forte" /></div>
        </div>
        <div className="p-3">
          <p className="text-sm font-semibold">Apartamento na Saúde</p>
          <p className="text-xs text-stone-500">R$ 200.000 · 50% abaixo da avaliação</p>
        </div>
      </div>
    ),
  },
  {
    titulo: 'Entenda a nota',
    texto: 'Verde é oportunidade, vermelho é para evitar. Dentro do imóvel você vê o porquê de cada nota.',
    Visual: () => (
      <div className="w-64 space-y-1.5">
        {FAIXAS_SEMAFORO.map((f) => (
          <div key={f.letra} className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2 shadow-sm ring-1 ring-stone-200/70">
            <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-sm font-bold ${COR_SEMAFORO[f.letra].fundo} ${COR_SEMAFORO[f.letra].texto}`}>{f.letra}</span>
            <span className="text-xs font-medium text-stone-700">{f.rotulo}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    titulo: 'Veja até quanto pagar',
    texto: 'O lance máximo é o maior valor em que o imóvel ainda rende bem mais que a renda fixa.',
    Visual: () => (
      <Caixa className="w-64 space-y-3 p-4">
        <div>
          <div className="flex justify-between text-xs"><span className="text-stone-500">Preço mínimo</span><span className="font-semibold">R$ 200 mil</span></div>
          <div className="mt-1 h-3 w-[78%] rounded-full bg-stone-300" />
        </div>
        <div>
          <div className="flex justify-between text-xs"><span className="text-stone-500">Lance máximo</span><span className="font-semibold text-green-700">R$ 206 mil</span></div>
          <div className="mt-1 h-3 w-[82%] rounded-full bg-green-600" />
        </div>
        <p className="rounded-xl bg-green-50 px-2 py-1.5 text-center text-xs font-medium text-green-800">Mínimo abaixo do lance máximo: vale a pena</p>
      </Caixa>
    ),
  },
  {
    titulo: 'Confira os riscos',
    texto: 'Cada risco vem com o que fazer. Alguns, como usucapião, eliminam o imóvel na hora.',
    Visual: () => (
      <div className="w-64 space-y-2">
        {[
          ['⚠️', 'Imóvel ocupado', 'Pode levar meses para desocupar'],
          ['⚠️', 'Condomínio atrasado', 'Entra no custo da compra'],
          ['🚫', 'Usucapião em andamento', 'Não recomendado'],
        ].map(([icone, titulo, sub]) => (
          <Caixa key={titulo} className="flex items-center gap-3 py-2.5">
            <span className="text-lg" aria-hidden>{icone}</span>
            <div>
              <p className="text-xs font-semibold">{titulo}</p>
              <p className="text-[11px] text-stone-500">{sub}</p>
            </div>
          </Caixa>
        ))}
      </div>
    ),
  },
  {
    titulo: 'Faça a proposta',
    texto: 'Pelo site da Caixa ou pelo leiloeiro. À vista, ou financiado quando o anúncio permite.',
    Visual: () => (
      <div className="grid w-64 grid-cols-2 gap-2">
        <Caixa className="p-4 text-center">
          <Landmark className="mx-auto h-7 w-7 text-stone-700" strokeWidth={1.5} />
          <p className="mt-2 text-xs font-semibold">Venda direta</p>
          <p className="mt-1 text-[11px] text-stone-500">Quem oferece o mínimo primeiro leva</p>
        </Caixa>
        <Caixa className="p-4 text-center">
          <Gavel className="mx-auto h-7 w-7 text-stone-700" strokeWidth={1.5} />
          <p className="mt-2 text-xs font-semibold">Leilão</p>
          <p className="mt-1 text-[11px] text-stone-500">Vence o maior lance</p>
        </Caixa>
      </div>
    ),
  },
  {
    titulo: 'Passe para o seu nome',
    texto: 'Pague o ITBI na Prefeitura e registre no cartório. Só depois do registro o imóvel é seu.',
    Visual: () => (
      <div className="flex w-72 items-center justify-between">
        {[
          { Icone: FileCheck2, t: 'ITBI', s: '3% em SP' },
          { Icone: Landmark, t: 'Cartório', s: 'Registro' },
          { Icone: KeyRound, t: 'É seu', s: 'Chave na mão' },
        ].map(({ Icone, t, s }, n) => (
          <div key={t} className="flex items-center">
            <Caixa className="w-20 p-2 text-center">
              <Icone className="mx-auto h-6 w-6 text-stone-700" strokeWidth={1.5} />
              <p className="mt-1 text-xs font-semibold">{t}</p>
              <p className="text-[10px] text-stone-500">{s}</p>
            </Caixa>
            {n < 2 && <ArrowRight className="mx-1 h-4 w-4 text-stone-400" />}
          </div>
        ))}
      </div>
    ),
  },
  {
    titulo: 'Desocupe, reforme e venda',
    texto: 'Do lance à venda leva em torno de um ano, mais o tempo de desocupar. A conta já inclui tudo isso.',
    Visual: () => (
      <Caixa className="w-72 p-4">
        <div className="flex items-center gap-2 text-xs text-stone-500"><Timer className="h-4 w-4" /> Cerca de 14 meses (imóvel vazio)</div>
        <div className="mt-3 flex h-8 overflow-hidden rounded-xl text-[10px] font-medium text-white">
          <div className="flex w-[14%] items-center justify-center bg-stone-500">Docs</div>
          <div className="flex w-[22%] items-center justify-center bg-stone-700">Reforma</div>
          <div className="flex flex-1 items-center justify-center bg-green-600">Venda</div>
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-stone-500"><span>2 meses</span><span>3 meses</span><span>6 a 12 meses</span></div>
      </Caixa>
    ),
  },
  {
    titulo: 'A gente te acompanha',
    texto: 'Gostou de um imóvel? Toque em "Tenho interesse" e a gente te ajuda em cada etapa.',
    Visual: () => (
      <Caixa className="flex w-72 items-center justify-between gap-3 rounded-3xl p-3 pl-4">
        <div>
          <p className="text-[10px] text-stone-500">Lance máximo recomendado</p>
          <p className="font-bold">R$ 206 mil</p>
        </div>
        <span className="flex items-center gap-1.5 rounded-2xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white">
          <Heart className="h-4 w-4" /> Tenho interesse
        </span>
      </Caixa>
    ),
  },
];

export function GuiaInterativo() {
  const [n, setN] = useState(0);
  const toque = useRef<number | null>(null);
  const ultimo = n === PASSOS.length - 1;
  const passo = PASSOS[n];

  function ir(novo: number) {
    if (novo < 0 || novo >= PASSOS.length) return;
    setN(novo);
    registrar('guia_passo', { passo: novo + 1, titulo: PASSOS[novo].titulo });
  }

  return (
    <div
      onTouchStart={(e) => (toque.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (toque.current === null) return;
        const dx = e.changedTouches[0].clientX - toque.current;
        if (Math.abs(dx) > 50) ir(n + (dx < 0 ? 1 : -1));
        toque.current = null;
      }}
    >
      <div className="flex gap-1.5" aria-label={`Passo ${n + 1} de ${PASSOS.length}`}>
        {PASSOS.map((p, i) => (
          <button key={p.titulo} onClick={() => ir(i)} aria-label={`Ir para o passo ${i + 1}: ${p.titulo}`} className={`h-1.5 flex-1 rounded-full transition ${i <= n ? 'bg-stone-900' : 'bg-stone-300'}`} />
        ))}
      </div>

      <div className="mt-6 flex h-64 items-center justify-center rounded-3xl bg-stone-200/50">
        <passo.Visual />
      </div>

      <p className="mt-6 text-xs font-medium text-stone-500">Passo {n + 1} de {PASSOS.length}</p>
      <h2 className="mt-1 text-2xl font-bold tracking-tight">{passo.titulo}</h2>
      <p className="mt-2 min-h-[3rem] text-[15px] leading-relaxed text-stone-700">{passo.texto}</p>

      <div className="mt-6 flex gap-3">
        <button onClick={() => ir(n - 1)} disabled={n === 0} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white ring-1 ring-stone-200 disabled:opacity-30" aria-label="Passo anterior">
          <ArrowLeft className="h-5 w-5" />
        </button>
        {ultimo ? (
          <Link href="/" onClick={() => registrar('guia_concluido')} className="flex h-12 flex-1 items-center justify-center rounded-2xl bg-stone-900 text-[15px] font-semibold text-white">
            Ver imóveis
          </Link>
        ) : (
          <button onClick={() => ir(n + 1)} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-stone-900 text-[15px] font-semibold text-white">
            Próximo <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

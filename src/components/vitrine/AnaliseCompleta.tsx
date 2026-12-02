'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, ChevronDown, Lock } from 'lucide-react';
import type { Aviso } from '@/engine/tipos';
import type { ResultadoAnalise } from '@/engine/analisar';
import { registrar } from '@/lib/analytics';
import { BotaoEntrar, useSessao } from '../auth';
import { ContaCompleta } from './ContaCompleta';

/** Parte da página que só aparece para quem entrou na conta. */
export function AnaliseCompleta({ slug, children }: { slug: string; children: React.ReactNode }) {
  const s = useSessao();
  const bloqueado = s.ativo && !s.carregando && !s.logado;
  // Se o login não carregar (rede ruim, serviço fora), não esconde a análise para sempre.
  const [desistiu, setDesistiu] = useState(false);
  useEffect(() => {
    if (!s.carregando) return;
    const t = setTimeout(() => setDesistiu(true), 4000);
    return () => clearTimeout(t);
  }, [s.carregando]);

  useEffect(() => {
    if (bloqueado) registrar('bloqueio_visto', { imovel: slug });
  }, [bloqueado, slug]);

  if (!bloqueado) return <>{s.carregando && !desistiu ? null : children}</>;

  return (
    <section className="relative overflow-hidden rounded-3xl bg-white p-5 ring-1 ring-stone-200/70">
      <div aria-hidden className="pointer-events-none select-none space-y-3 blur-[3px]">
        <div className="h-4 w-40 rounded bg-stone-200" />
        <div className="h-3 w-full rounded bg-stone-100" />
        <div className="h-3 w-5/6 rounded bg-stone-100" />
        <div className="h-3 w-full rounded bg-stone-100" />
        <div className="h-3 w-2/3 rounded bg-stone-100" />
        <div className="h-3 w-4/5 rounded bg-stone-100" />
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/70 px-6 text-center">
        <Lock className="h-6 w-6 text-stone-700" />
        <p className="mt-2 font-semibold">Riscos e conta completa</p>
        <p className="mt-1 text-sm text-stone-600">Grátis, só entrar com sua conta.</p>
        <BotaoEntrar origem="analise_completa">
          <button className="mt-4 rounded-full bg-stone-900 px-6 py-3 text-sm font-medium text-white">Entrar para ver</button>
        </BotaoEntrar>
        <p className="mt-2 text-[11px] text-stone-500">
          Ao entrar, você concorda com o <Link href="/privacidade" className="underline">aviso de privacidade</Link>.
        </p>
      </div>
    </section>
  );
}

/** Seção recolhível com a conta completa; registra quando é aberta. */
export function SecaoConta({ a, slug }: { a: ResultadoAnalise; slug: string }) {
  return (
    <details
      className="group rounded-3xl bg-white p-5 ring-1 ring-stone-200/70"
      onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && registrar('conta_completa_aberta', { imovel: slug })}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
        Ver a conta completa
        <ChevronDown className="h-5 w-5 transition group-open:rotate-180" />
      </summary>
      <p className="mt-1 text-xs text-stone-500">Cada custo, de onde saiu e o retorno em três cenários.</p>
      <div className="mt-4">
        <ContaCompleta a={a} slug={slug} />
      </div>
    </details>
  );
}

/** Registra a visita à página do imóvel com a nota que ele tem. */
export function RegistrarVisita({ slug, semaforo }: { slug: string; semaforo: string }) {
  useEffect(() => registrar('imovel_visto', { imovel: slug, semaforo }), [slug, semaforo]);
  return null;
}

/** Pontos de atenção que já são o checklist: marcar quando resolver. */
export function PontosAtencao({ avisos, slug }: { avisos: Aviso[]; slug: string }) {
  const [feitos, setFeitos] = useState<Record<string, boolean>>({});
  const atencao = avisos.filter((x) => x.tipo !== 'positiva');
  const positivos = avisos.filter((x) => x.tipo === 'positiva');
  const extras = [
    { id: 'ler_edital', tipo: 'atencao' as const, titulo: 'Ler o edital inteiro', motivo: '', acao: 'Regras de pagamento e de despesas.' },
    { id: 'visitar', tipo: 'atencao' as const, titulo: 'Visitar o endereço', motivo: '', acao: 'Estado do prédio, da rua e se há alguém morando.' },
  ];
  const itens = [...atencao, ...extras];
  const feitosN = itens.filter((x) => feitos[x.id]).length;
  return (
    <section className="rounded-3xl bg-white p-5 ring-1 ring-stone-200/70">
      <div className="flex items-baseline justify-between">
        <h2 className="font-semibold">Antes do lance</h2>
        <span className="text-xs text-stone-500">{feitosN} de {itens.length}</span>
      </div>
      {positivos.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {positivos.map((x) => (
            <span key={x.id} className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-800">✓ {x.titulo}</span>
          ))}
        </div>
      )}
      <ul className="mt-3 divide-y divide-stone-100">
        {itens.map((x) => {
          const ok = !!feitos[x.id];
          return (
            <li key={x.id}>
              <label className="flex cursor-pointer gap-3 py-3">
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={ok}
                  onChange={(e) => {
                    setFeitos({ ...feitos, [x.id]: e.target.checked });
                    if (e.target.checked) registrar('checklist_marcado', { imovel: slug, item: x.id });
                  }}
                />
                <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md ring-1 ${ok ? 'bg-stone-900 ring-stone-900' : x.tipo === 'eliminatoria' ? 'ring-red-400' : 'ring-stone-300'}`}>
                  {ok && <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />}
                </span>
                <span className={ok ? 'text-stone-400 line-through' : ''}>
                  <span className={`block text-sm font-medium ${x.tipo === 'eliminatoria' && !ok ? 'text-red-700' : ''}`}>{x.titulo}</span>
                  <span className="block text-xs text-stone-500">{x.acao}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

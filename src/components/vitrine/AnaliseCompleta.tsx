'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Lock } from 'lucide-react';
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
        <p className="mt-2 font-semibold">Veja a análise completa</p>
        <p className="mt-1 text-sm text-stone-600">Pontos de atenção, a conta linha a linha e o que conferir antes do lance. É grátis.</p>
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

/** Checklist do que conferir antes do lance. */
export function ChecklistLance({ itens, slug }: { itens: string[]; slug: string }) {
  const [feitos, setFeitos] = useState<Record<string, boolean>>({});
  return (
    <section className="rounded-3xl bg-white p-5 ring-1 ring-stone-200/70">
      <h2 className="font-semibold">Antes de dar o lance</h2>
      <ul className="mt-3 space-y-3 text-sm">
        {itens.map((item) => (
          <li key={item}>
            <label className="flex gap-3">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 shrink-0 accent-stone-900"
                checked={!!feitos[item]}
                onChange={(e) => {
                  setFeitos({ ...feitos, [item]: e.target.checked });
                  if (e.target.checked) registrar('checklist_marcado', { imovel: slug, item });
                }}
              />
              <span className={feitos[item] ? 'text-stone-400 line-through' : ''}>{item}</span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Registra a visita à página do imóvel com a nota que ele tem. */
export function RegistrarVisita({ slug, semaforo }: { slug: string; semaforo: string }) {
  useEffect(() => registrar('imovel_visto', { imovel: slug, semaforo }), [slug, semaforo]);
  return null;
}

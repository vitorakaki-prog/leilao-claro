'use client';

import { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { reaisCurto } from './ui';

export function BarraInteresse({ slug, titulo, lanceMaximo }: { slug: string; titulo: string; lanceMaximo: number | null }) {
  const [aberto, setAberto] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [dados, setDados] = useState({ nome: '', whatsapp: '', primeiraVez: '' });
  const valido = dados.nome.trim().length > 1 && dados.whatsapp.replace(/\D/g, '').length >= 10 && dados.primeiraVez;

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!valido) return;
    // TODO: gravar o contato (definido na próxima etapa). Por enquanto, só confirma na tela.
    console.info('interesse', { slug, ...dados });
    setEnviado(true);
  }

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-stone-500">Lance máximo recomendado</p>
            <p className="text-lg font-semibold text-stone-900">{lanceMaximo === null ? 'Não recomendado' : reaisCurto(lanceMaximo)}</p>
          </div>
          <button onClick={() => setAberto(true)} className="rounded-full bg-stone-900 px-6 py-3 text-sm font-medium text-white">
            Tenho interesse
          </button>
        </div>
      </div>

      {aberto && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/40 sm:items-center" onClick={() => setAberto(false)}>
          <div className="w-full max-w-md rounded-t-3xl bg-white p-6 pb-[max(24px,env(safe-area-inset-bottom))] sm:rounded-3xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="titulo-interesse">
            <div className="flex items-start justify-between">
              <h2 id="titulo-interesse" className="text-lg font-semibold">{enviado ? 'Recebemos seu interesse' : 'Quer avançar com este imóvel?'}</h2>
              <button onClick={() => setAberto(false)} aria-label="Fechar" className="rounded-full p-1 text-stone-500"><X className="h-5 w-5" /></button>
            </div>
            {enviado ? (
              <div className="mt-4 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
                <p className="mt-3 text-sm text-stone-600">Vamos te chamar no WhatsApp para conversar sobre o {titulo.toLowerCase()} e os próximos passos.</p>
                <button onClick={() => setAberto(false)} className="mt-5 w-full rounded-full bg-stone-900 py-3 text-sm font-medium text-white">Voltar ao imóvel</button>
              </div>
            ) : (
              <form onSubmit={enviar} className="mt-4 space-y-4">
                <p className="text-sm text-stone-600">Deixe seu contato e a gente te ajuda com a análise completa e o passo a passo da compra.</p>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-stone-600">Seu nome</span>
                  <input className="w-full rounded-2xl border border-stone-300 px-4 py-3 text-sm outline-none focus:border-stone-900" value={dados.nome} onChange={(e) => setDados({ ...dados, nome: e.target.value })} autoComplete="name" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-stone-600">WhatsApp com DDD</span>
                  <input className="w-full rounded-2xl border border-stone-300 px-4 py-3 text-sm outline-none focus:border-stone-900" inputMode="tel" placeholder="(11) 99999-9999" value={dados.whatsapp} onChange={(e) => setDados({ ...dados, whatsapp: e.target.value })} autoComplete="tel" />
                </label>
                <fieldset>
                  <legend className="mb-2 text-xs font-medium text-stone-600">É sua primeira vez em leilão?</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {['Sim', 'Não'].map((op) => (
                      <button type="button" key={op} onClick={() => setDados({ ...dados, primeiraVez: op })} aria-pressed={dados.primeiraVez === op}
                        className={`rounded-2xl py-3 text-sm ${dados.primeiraVez === op ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-700'}`}>
                        {op}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <button type="submit" disabled={!valido} className="w-full rounded-full bg-stone-900 py-3 text-sm font-medium text-white disabled:opacity-40">
                  Receber análise completa e acompanhamento
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

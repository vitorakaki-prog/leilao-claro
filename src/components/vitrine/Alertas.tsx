'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BellRing, CheckCircle2, X } from 'lucide-react';
import { definirPessoa, registrar } from '@/lib/analytics';
import { BotaoEntrar, useSessao } from '../auth';
import { OPCOES, rotulo, semFiltro, type Filtros } from './filtros';

/** Cartão "Receber alertas": a pessoa escolhe o que quer receber e deixa o WhatsApp. */
export function Alertas({ filtrosAtuais }: { filtrosAtuais: Filtros }) {
  const sessao = useSessao();
  const [aberto, setAberto] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [pref, setPref] = useState<Filtros>(filtrosAtuais);
  const [whatsapp, setWhatsapp] = useState('');
  const [nome, setNome] = useState('');
  const precisaNome = !sessao.nome;
  const valido = whatsapp.replace(/\D/g, '').length >= 10 && (!precisaNome || nome.trim().length > 1);

  function abrir() {
    setPref(filtrosAtuais);
    setAberto(true);
    registrar('alerta_aberto', { ...filtrosAtuais });
  }

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!valido) return;
    const dados = {
      alerta_regiao: rotulo('zona', pref.zona),
      alerta_valor: rotulo('valor', pref.valor),
      alerta_nota: rotulo('nota', pref.nota),
      alerta_sem_filtro: semFiltro(pref),
    };
    definirPessoa({ whatsapp, name: sessao.nome ?? nome, email: sessao.email, ...dados });
    registrar('alerta_inscrito', { whatsapp, nome: sessao.nome ?? nome, email: sessao.email, ...dados });
    setEnviado(true);
  }

  const botao = (
    <button onClick={sessao.logado ? abrir : undefined} className="mt-3 rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-stone-900">
      Quero receber alertas
    </button>
  );

  return (
    <>
      <section className="rounded-3xl bg-stone-900 p-5 text-white">
        <div className="flex items-center gap-2">
          <BellRing className="h-5 w-5" />
          <h2 className="font-semibold">Seja avisado das oportunidades</h2>
        </div>
        <p className="mt-1 text-sm text-stone-300">Escolha região, valor e nota. Quando entrar um imóvel assim, a gente te avisa no WhatsApp. Sem ficar procurando edital.</p>
        {sessao.logado ? botao : <BotaoEntrar origem="alertas">{botao}</BotaoEntrar>}
      </section>

      {aberto && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/40 sm:items-center" onClick={() => setAberto(false)}>
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-6 pb-[max(24px,env(safe-area-inset-bottom))] sm:rounded-3xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="titulo-alertas">
            <div className="flex items-start justify-between">
              <h2 id="titulo-alertas" className="text-lg font-semibold">{enviado ? 'Alertas ativados' : 'Que imóveis você quer receber?'}</h2>
              <button onClick={() => setAberto(false)} aria-label="Fechar" className="rounded-full p-1 text-stone-500"><X className="h-5 w-5" /></button>
            </div>
            {enviado ? (
              <div className="mt-4 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
                <p className="mt-3 text-sm text-stone-600">
                  {semFiltro(pref) ? 'Você vai receber todas as oportunidades novas' : `Você vai receber: ${[rotulo('zona', pref.zona), rotulo('valor', pref.valor), rotulo('nota', pref.nota)].join(' · ')}`}, no WhatsApp {whatsapp}.
                </p>
                <button onClick={() => setAberto(false)} className="mt-5 w-full rounded-full bg-stone-900 py-3 text-sm font-medium text-white">Voltar aos imóveis</button>
              </div>
            ) : (
              <form onSubmit={enviar} className="mt-4 space-y-4">
                {(['zona', 'valor', 'nota'] as const).map((k) => (
                  <label key={k} className="block">
                    <span className="mb-1 block text-xs font-medium text-stone-600">{k === 'zona' ? 'Região' : k === 'valor' ? 'Faixa de valor' : 'Nota'}</span>
                    <select
                      className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm outline-none focus:border-stone-900"
                      value={pref[k]}
                      onChange={(e) => setPref({ ...pref, [k]: e.target.value })}
                    >
                      {OPCOES[k].map((o) => <option key={o.v} value={o.v}>{o.r}</option>)}
                    </select>
                  </label>
                ))}
                {precisaNome && (
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-stone-600">Seu nome</span>
                    <input className="w-full rounded-2xl border border-stone-300 px-4 py-3 text-sm outline-none focus:border-stone-900" value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" />
                  </label>
                )}
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-stone-600">WhatsApp com DDD</span>
                  <input className="w-full rounded-2xl border border-stone-300 px-4 py-3 text-sm outline-none focus:border-stone-900" inputMode="tel" placeholder="(11) 99999-9999" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} autoComplete="tel" />
                </label>
                <button type="submit" disabled={!valido} className="w-full rounded-full bg-stone-900 py-3 text-sm font-medium text-white disabled:opacity-40">
                  Ativar alertas
                </button>
                <p className="text-center text-[11px] text-stone-500">
                  Usamos seu WhatsApp só para os alertas. Você pode pedir para parar quando quiser. <Link href="/privacidade" className="underline">Aviso de privacidade</Link>
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, BellRing, Check, CheckCircle2, Clock, Filter, X, Zap } from 'lucide-react';
import { definirPessoa, registrar } from '@/lib/analytics';
import { BotaoEntrar, useSessao } from '../auth';
import { FILTROS_VAZIOS, OPCOES, rotulo, semFiltro, type Filtros } from './filtros';

// Um único pop-up de alertas, aberto pelo sino do topo ou pelo cartão da vitrine.
const EVENTO = 'leilaoclaro:abrir-alertas';
const CHAVE_INSCRITO = 'leilaoclaro:alerta-inscrito';
const CHAVE_DICA = 'leilaoclaro:dica-sino-vista';

const ler = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const gravar = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* sem armazenamento: só não lembra */
  }
};

export function abrirAlertas(origem: string, filtros?: Filtros) {
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: { origem, filtros } }));
}

function useInscrito() {
  const [inscrito, setInscrito] = useState(false);
  useEffect(() => {
    setInscrito(ler(CHAVE_INSCRITO) === '1');
    const f = () => setInscrito(ler(CHAVE_INSCRITO) === '1');
    window.addEventListener('storage', f);
    window.addEventListener(EVENTO + ':inscrito', f);
    return () => {
      window.removeEventListener('storage', f);
      window.removeEventListener(EVENTO + ':inscrito', f);
    };
  }, []);
  return inscrito;
}

/** Sino fixo no topo, com bolinha pulsando. Abre o pop-up sozinho uma vez, na primeira visita. */
export function BotaoSino() {
  const inscrito = useInscrito();

  useEffect(() => {
    if (ler(CHAVE_DICA) || ler(CHAVE_INSCRITO)) return;
    const t = setTimeout(() => {
      gravar(CHAVE_DICA, '1');
      abrirAlertas('automatico');
    }, 6000);
    return () => clearTimeout(t);
  }, []);

  return (
    <button
      onClick={() => {
        gravar(CHAVE_DICA, '1');
        abrirAlertas('sino');
      }}
      aria-label={inscrito ? 'Alertas ativados' : 'Ativar alertas de oportunidades'}
      className="relative flex h-11 w-11 items-center justify-center rounded-full bg-stone-900 text-white shadow-md active:scale-95"
    >
      {inscrito ? <BellRing className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
      {inscrito ? (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-green-500 ring-2 ring-stone-100">
          <Check className="h-2.5 w-2.5" strokeWidth={3} />
        </span>
      ) : (
        <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-green-500 ring-2 ring-stone-100" />
        </span>
      )}
    </button>
  );
}

/** Cartão da vitrine que abre o mesmo pop-up. */
export function Alertas({ filtrosAtuais }: { filtrosAtuais: Filtros }) {
  return (
    <section className="rounded-3xl bg-stone-900 p-5 text-white">
      <div className="flex items-center gap-2">
        <BellRing className="h-5 w-5" />
        <h2 className="font-semibold">Receba as oportunidades</h2>
      </div>
      <p className="mt-1 text-sm text-stone-300">A gente te avisa no WhatsApp quando entrar um imóvel do seu jeito.</p>
      <button onClick={() => abrirAlertas('cartao', filtrosAtuais)} className="mt-3 rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-stone-900">
        Quero receber alertas
      </button>
    </section>
  );
}

const VANTAGENS = [
  { Icone: Zap, texto: 'Saiba antes dos outros' },
  { Icone: Filter, texto: 'Só sua região, valor e nota' },
  { Icone: Clock, texto: 'Aviso direto no WhatsApp' },
];

/** Pop-up único de alertas. Montado uma vez na página. */
export function PopupAlertas() {
  const sessao = useSessao();
  const [aberto, setAberto] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [pref, setPref] = useState<Filtros>(FILTROS_VAZIOS);
  const [whatsapp, setWhatsapp] = useState('');
  const [nome, setNome] = useState('');
  const precisaNome = !sessao.nome;
  const valido = whatsapp.replace(/\D/g, '').length >= 10 && (!precisaNome || nome.trim().length > 1);

  useEffect(() => {
    const abrir = (e: Event) => {
      const { origem, filtros } = (e as CustomEvent<{ origem: string; filtros?: Filtros }>).detail;
      setPref(filtros ?? FILTROS_VAZIOS);
      setEnviado(false);
      setAberto(true);
      registrar('alerta_aberto', { origem, ...(filtros ?? {}) });
    };
    window.addEventListener(EVENTO, abrir);
    return () => window.removeEventListener(EVENTO, abrir);
  }, []);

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
    gravar(CHAVE_INSCRITO, '1');
    window.dispatchEvent(new Event(EVENTO + ':inscrito'));
    setEnviado(true);
  }

  if (!aberto) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]" onClick={() => setAberto(false)}>
      <div className="max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="titulo-alertas">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-900 text-white">
            <BellRing className="h-6 w-6" />
          </div>
          <button onClick={() => setAberto(false)} aria-label="Fechar" className="rounded-full p-1 text-stone-500"><X className="h-5 w-5" /></button>
        </div>

        {enviado ? (
          <div className="mt-4">
            <h2 id="titulo-alertas" className="text-xl font-bold">Alertas ativados</h2>
            <div className="mt-4 flex items-start gap-3 rounded-2xl bg-green-50 p-4 text-sm text-green-900">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <p>
                {semFiltro(pref) ? 'Você vai receber todas as oportunidades novas' : `Você vai receber: ${[rotulo('zona', pref.zona), rotulo('valor', pref.valor), rotulo('nota', pref.nota)].join(' · ')}`}, no WhatsApp {whatsapp}.
              </p>
            </div>
            <button onClick={() => setAberto(false)} className="mt-5 w-full rounded-full bg-stone-900 py-3 text-sm font-medium text-white">Voltar aos imóveis</button>
          </div>
        ) : (
          <>
            <h2 id="titulo-alertas" className="mt-4 text-xl font-bold">Não perca a próxima oportunidade</h2>
            <p className="mt-1 text-sm text-stone-600">A gente te avisa quando entrar um imóvel que vale a pena.</p>

            {!sessao.logado ? (
              <>
                <ul className="mt-5 space-y-3">
                  {VANTAGENS.map(({ Icone, texto }) => (
                    <li key={texto} className="flex items-center gap-3 text-sm">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-stone-100"><Icone className="h-4 w-4 text-stone-800" /></span>
                      {texto}
                    </li>
                  ))}
                </ul>
                <BotaoEntrar origem="alertas_popup">
                  <button className="mt-6 w-full rounded-full bg-stone-900 py-3.5 text-sm font-semibold text-white">Criar conta grátis e ativar</button>
                </BotaoEntrar>
                <button onClick={() => setAberto(false)} className="mt-2 w-full py-2 text-center text-sm text-stone-500">Agora não</button>
              </>
            ) : (
              <form onSubmit={enviar} className="mt-5 space-y-4">
                <div className="grid grid-cols-2 gap-2">
                {(['zona', 'nota'] as const).map((k) => (
                  <label key={k} className="block">
                    <span className="mb-1 block text-xs font-medium text-stone-600">{k === 'zona' ? 'Região' : 'Nota'}</span>
                    <select className="w-full rounded-2xl border border-stone-300 bg-white px-3 py-3 text-sm outline-none focus:border-stone-900" value={pref[k]} onChange={(e) => setPref({ ...pref, [k]: e.target.value })}>
                      {OPCOES[k].map((o) => <option key={o.v} value={o.v}>{o.r}</option>)}
                    </select>
                  </label>
                ))}
                </div>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-stone-600">Faixa de valor</span>
                  <select className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm outline-none focus:border-stone-900" value={pref.valor} onChange={(e) => setPref({ ...pref, valor: e.target.value as Filtros['valor'] })}>
                    {OPCOES.valor.map((o) => <option key={o.v} value={o.v}>{o.r}</option>)}
                  </select>
                </label>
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
                <button type="submit" disabled={!valido} className="w-full rounded-full bg-stone-900 py-3.5 text-sm font-semibold text-white disabled:opacity-40">Ativar alertas</button>
              </form>
            )}
            <p className="mt-3 text-center text-[11px] text-stone-500">
              Só para alertas. Pare quando quiser. <Link href="/privacidade" className="underline">Privacidade</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

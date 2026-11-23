import { Home } from 'lucide-react';
import type { Semaforo } from '@/engine/analisar';

export const COR_SEMAFORO: Record<Semaforo, { fundo: string; texto: string; suave: string }> = {
  A: { fundo: 'bg-green-700', texto: 'text-white', suave: 'bg-green-50 text-green-800' },
  B: { fundo: 'bg-green-400', texto: 'text-green-950', suave: 'bg-green-50 text-green-800' },
  C: { fundo: 'bg-yellow-400', texto: 'text-yellow-950', suave: 'bg-yellow-50 text-yellow-800' },
  D: { fundo: 'bg-orange-400', texto: 'text-orange-950', suave: 'bg-orange-50 text-orange-800' },
  E: { fundo: 'bg-red-600', texto: 'text-white', suave: 'bg-red-50 text-red-800' },
};

/** Letra + cor + palavra: a cor nunca aparece sozinha. */
export function SeloSemaforo({ letra, rotulo, tamanho = 'md' }: { letra: Semaforo; rotulo: string; tamanho?: 'md' | 'lg' }) {
  const c = COR_SEMAFORO[letra];
  if (tamanho === 'lg')
    return (
      <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-3xl font-bold ${c.fundo} ${c.texto}`} aria-label={`Semáforo ${letra}: ${rotulo}`}>
        {letra}
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 py-1 pl-1 pr-3 text-xs font-medium text-stone-900 shadow-sm backdrop-blur">
      <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${c.fundo} ${c.texto}`}>{letra}</span>
      {rotulo}
    </span>
  );
}

const TONS = ['from-stone-300 to-stone-400', 'from-slate-300 to-slate-400', 'from-zinc-300 to-zinc-400', 'from-neutral-300 to-neutral-400'];

export function FotoImovel({ fotos, titulo, indice = 0, className = '' }: { fotos: string[]; titulo: string; indice?: number; className?: string }) {
  if (fotos[0])
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={fotos[0]} alt={titulo} className={`h-full w-full object-cover ${className}`} />;
  return (
    <div className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br ${TONS[indice % TONS.length]} ${className}`} role="img" aria-label={`${titulo} — foto em breve`}>
      <Home className="h-10 w-10 text-white/80" strokeWidth={1.5} />
      <span className="text-xs font-medium text-white/80">Foto em breve</span>
    </div>
  );
}

export const reaisCurto = (v: number) =>
  v >= 1_000_000
    ? `R$ ${(v / 1_000_000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} mi`
    : `R$ ${Math.round(v / 1000).toLocaleString('pt-BR')} mil`;

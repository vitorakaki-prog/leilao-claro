import type { ImovelAnalisado, Zona } from '@/data/imoveis';
import { ZONAS } from '@/data/imoveis';
import type { Semaforo } from '@/engine/analisar';

export interface Filtros {
  zona: Zona | 'todas';
  valor: 'todos' | 'ate150' | '150a250' | '250a400' | 'acima400';
  nota: 'todas' | 'A' | 'AB' | 'ABC';
}

export const FILTROS_VAZIOS: Filtros = { zona: 'todas', valor: 'todos', nota: 'todas' };

export const OPCOES = {
  zona: [{ v: 'todas', r: 'Todas as regiões' }, ...ZONAS.map((z) => ({ v: z, r: z }))],
  valor: [
    { v: 'todos', r: 'Qualquer valor' },
    { v: 'ate150', r: 'Até R$ 150 mil' },
    { v: '150a250', r: 'R$ 150 a 250 mil' },
    { v: '250a400', r: 'R$ 250 a 400 mil' },
    { v: 'acima400', r: 'Acima de R$ 400 mil' },
  ],
  nota: [
    { v: 'todas', r: 'Todas as notas' },
    { v: 'A', r: 'Só A' },
    { v: 'AB', r: 'A e B' },
    { v: 'ABC', r: 'A, B e C' },
  ],
} as const;

const FAIXAS: Record<Filtros['valor'], [number, number]> = {
  todos: [0, Infinity],
  ate150: [0, 150_000],
  '150a250': [150_000, 250_000],
  '250a400': [250_000, 400_000],
  acima400: [400_000, Infinity],
};

const NOTAS: Record<Filtros['nota'], Semaforo[]> = {
  todas: ['A', 'B', 'C', 'D', 'E'],
  A: ['A'],
  AB: ['A', 'B'],
  ABC: ['A', 'B', 'C'],
};

export function aplicar(i: ImovelAnalisado, f: Filtros) {
  const [min, max] = FAIXAS[f.valor];
  return (
    (f.zona === 'todas' || i.zona === f.zona) &&
    i.entrada.valorMinimo >= min &&
    i.entrada.valorMinimo < max &&
    NOTAS[f.nota].includes(i.analise.semaforo)
  );
}

export const rotulo = <K extends keyof Filtros>(k: K, v: Filtros[K]) => OPCOES[k].find((o) => o.v === v)!.r;

export const semFiltro = (f: Filtros) => f.zona === 'todas' && f.valor === 'todos' && f.nota === 'todas';

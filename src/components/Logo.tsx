import Link from 'next/link';

/** Símbolo de O Leiloeiro: círculo escuro com o "O" branco no centro. */
export function Simbolo({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden>
      <circle cx="40" cy="40" r="36" fill="#1a1a1a" />
      <circle cx="40" cy="40" r="11" fill="#fff" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="O Leiloeiro, início">
      <Simbolo />
      <span className="text-[19px] font-extrabold uppercase tracking-[-0.5px] text-marca">Leiloeiro</span>
    </Link>
  );
}

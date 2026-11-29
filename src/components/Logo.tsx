import Link from 'next/link';

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-stone-900" aria-label="LeilãoClaro, início">
      <svg viewBox="0 0 512 512" className="h-8 w-8" aria-hidden>
        <rect width="512" height="512" rx="112" fill="#1c1917" />
        <path d="M120 262 L256 140 L392 262" fill="none" stroke="#fff" strokeWidth="36" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M162 232 V380 H350 V232" fill="none" stroke="#fff" strokeWidth="36" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="256" cy="312" r="38" fill="#22c55e" />
      </svg>
      LeilãoClaro
    </Link>
  );
}

import Link from 'next/link';
import { imoveisAnalisados } from '@/data/imoveis';
import { Vitrine } from '@/components/vitrine/Vitrine';
import { Logo } from '@/components/Logo';
import { MenuConta } from '@/components/auth';
import { BotaoSino } from '@/components/vitrine/Alertas';
import { HelpCircle } from 'lucide-react';

export default function Inicio() {
  const imoveis = imoveisAnalisados();
  return (
    <main className="mx-auto min-h-screen max-w-5xl bg-stone-100 px-4 pb-16 pt-5 sm:pt-8">
      <header className="flex items-center justify-between">
        <Logo />
        <div className="flex items-center gap-2">
          <Link href="/como-funciona" aria-label="Como funciona" className="flex h-11 items-center gap-1.5 rounded-full bg-white px-3.5 text-sm text-stone-700 shadow-sm ring-1 ring-stone-200/70">
            <HelpCircle className="h-5 w-5" />
            <span className="hidden sm:inline">Como funciona</span>
          </Link>
          <MenuConta />
          <BotaoSino />
        </div>
      </header>

      <section className="mt-6">
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-stone-900 sm:text-4xl">Imóveis de leilão já analisados</h1>
        <p className="mt-2 max-w-xl text-sm text-stone-600">
          Cada imóvel vem com uma nota de A a E, o lance máximo que vale a pena e o porquê de cada número.{' '}
          <Link href="/como-calculamos" className="font-medium text-stone-900 underline">Veja como calculamos</Link>.
        </p>
      </section>

      <section className="mt-5">
        <Vitrine imoveis={imoveis} />
      </section>

      <footer className="mt-10 text-center text-xs text-stone-500">
        <Link href="/como-calculamos" className="underline">Como calculamos a nota</Link>
        <span className="mx-2">·</span>
        <Link href="/privacidade" className="underline">Aviso de privacidade</Link>
      </footer>
    </main>
  );
}

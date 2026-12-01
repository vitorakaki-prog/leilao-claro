import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Aviso de privacidade' };

// Texto inicial para a fase de testes. Revisar com um advogado antes de abrir ao público.
const SECOES: [string, string][] = [
  ['Quem somos', 'O LeilãoClaro é um projeto em fase de testes que analisa imóveis de leilão e mostra se vale a pena comprar.'],
  ['O que coletamos', 'Ao entrar com sua conta, recebemos seu nome e e-mail. Se você tocar em "Tenho interesse" ou ativar alertas, recebemos também seu WhatsApp, se é sua primeira vez em leilão e as preferências do alerta (região, faixa de valor e nota). Registramos ainda como você usa o site: páginas visitadas, botões tocados e filtros usados. As gravações de uso não mostram o que você digita.'],
  ['Para que usamos', 'Para falar com você sobre o imóvel que te interessou, avisar de imóveis novos que combinam com seus alertas e para entender o que funciona e o que precisa melhorar no site. Não vendemos nem repassamos seus dados.'],
  ['Onde os dados ficam', 'O login é feito pelo Clerk e o registro de uso pelo PostHog, serviços especializados que guardam os dados com segurança.'],
  ['Seus direitos', 'Você pode pedir a qualquer momento para ver, corrigir ou apagar seus dados, como garante a Lei Geral de Proteção de Dados (LGPD). Basta responder a qualquer mensagem nossa pedindo isso.'],
];

export default function Privacidade() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
      <Link href="/" className="text-sm text-stone-600">← Voltar</Link>
      <h1 className="mt-3 text-2xl font-bold tracking-tight">Aviso de privacidade</h1>
      <p className="mt-2 text-sm text-stone-600">Em linguagem simples: o que coletamos, por quê e o que você pode pedir.</p>
      <div className="mt-6 space-y-3">
        {SECOES.map(([titulo, texto]) => (
          <section key={titulo} className="rounded-3xl bg-white p-5 ring-1 ring-stone-200/70">
            <h2 className="font-semibold">{titulo}</h2>
            <p className="mt-1 text-sm text-stone-700">{texto}</p>
          </section>
        ))}
      </div>
    </main>
  );
}

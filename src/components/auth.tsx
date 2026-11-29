'use client';

// Login com Clerk, ligado só quando a chave existe (CLERK_ATIVO).
// Sem a chave, todo mundo é tratado como "logado" e nada fica bloqueado.

import { useEffect } from 'react';
import { SignInButton, UserButton, useUser } from '@clerk/nextjs';
import { CLERK_ATIVO } from '@/lib/config';
import { esquecer, identificar, registrar } from '@/lib/analytics';

export interface Sessao {
  /** O login está ligado neste site. */
  ativo: boolean;
  carregando: boolean;
  logado: boolean;
  nome?: string;
  email?: string;
}

function useSessaoClerk(): Sessao {
  const { isLoaded, isSignedIn, user } = useUser();
  return {
    ativo: true,
    carregando: !isLoaded,
    logado: !!isSignedIn,
    nome: user?.fullName ?? user?.firstName ?? undefined,
    email: user?.primaryEmailAddress?.emailAddress,
  };
}

const useSessaoAberta = (): Sessao => ({ ativo: false, carregando: false, logado: true });

/** A escolha é fixa no carregamento do site, então a regra dos hooks é respeitada. */
export const useSessao: () => Sessao = CLERK_ATIVO ? useSessaoClerk : useSessaoAberta;

/** Liga a pessoa logada ao registro de uso, para ver o caminho de cada um. */
function IdentificarClerk() {
  const { isLoaded, isSignedIn, user } = useUser();
  useEffect(() => {
    if (!isLoaded) return;
    if (isSignedIn && user) {
      identificar(user.id, { email: user.primaryEmailAddress?.emailAddress, name: user.fullName });
    } else {
      esquecer();
    }
  }, [isLoaded, isSignedIn, user]);
  return null;
}

export const Identificar = CLERK_ATIVO ? IdentificarClerk : () => null;

/** Botão que abre a janela de login. Sem login ativo, mostra só o conteúdo. */
export function BotaoEntrar({ children, origem }: { children: React.ReactElement; origem: string }) {
  if (!CLERK_ATIVO) return children;
  return (
    <SignInButton mode="modal">
      <span onClickCapture={() => registrar('login_iniciado', { origem })}>{children}</span>
    </SignInButton>
  );
}

/** Canto do cabeçalho: foto da conta ou botão "Entrar". */
export function MenuConta() {
  const s = useSessao();
  if (!s.ativo || s.carregando) return null;
  if (s.logado) return <UserButton />;
  return (
    <BotaoEntrar origem="cabecalho">
      <button className="rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white">Entrar</button>
    </BotaoEntrar>
  );
}

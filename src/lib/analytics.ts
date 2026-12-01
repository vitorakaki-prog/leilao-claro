'use client';

import posthog from 'posthog-js';
import { POSTHOG_HOST, POSTHOG_KEY } from './config';

let iniciado = false;

export function iniciarAnalytics() {
  if (iniciado || !POSTHOG_KEY || typeof window === 'undefined') return;
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    capture_pageview: 'history_change', // conta cada página, inclusive navegação sem recarregar
    autocapture: true, // registra cliques em botões e links
    session_recording: { maskAllInputs: true }, // gravações não mostram o que é digitado
    person_profiles: 'identified_only',
  });
  iniciado = true;
}

/** Registra uma ação do usuário. Sem PostHog configurado, não faz nada. */
export function registrar(evento: string, propriedades?: Record<string, unknown>) {
  if (iniciado) posthog.capture(evento, propriedades);
  else if (process.env.NODE_ENV === 'development') console.info('[evento]', evento, propriedades);
}

export function identificar(id: string, dados: Record<string, unknown>) {
  if (iniciado) posthog.identify(id, dados);
}

export function esquecer() {
  if (iniciado) posthog.reset();
}

/** Grava dados no perfil da pessoa (nome, WhatsApp, preferências). */
export function definirPessoa(dados: Record<string, unknown>) {
  if (iniciado) posthog.setPersonProperties(dados);
}

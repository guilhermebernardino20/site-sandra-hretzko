"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Escolha da visitante sobre o mapa do Google (o único recurso de terceiros que pode gravar cookies).
 * Fica no próprio navegador (localStorage), sem cookie nosso e sem envio a servidor.
 */
export type MapConsent = "aceito" | "recusado" | null;

const KEY = "sh-consentimento-mapa";
const EVENT = "sh-consentimento";

function read(): MapConsent {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "aceito" || v === "recusado" ? v : null;
  } catch {
    return null; // navegação privada ou armazenamento bloqueado: trata como "ainda não escolheu"
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Retorna [escolha, pronto, definir]. "pronto" é falso no servidor, para não piscar o aviso antes de ler o navegador. */
export function useMapConsent() {
  const value = useSyncExternalStore(subscribe, read, () => null);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const set = useCallback((v: Exclude<MapConsent, null>) => {
    try {
      window.localStorage.setItem(KEY, v);
    } catch {
      /* sem armazenamento: a escolha vale só nesta visita */
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [value, ready, set] as const;
}

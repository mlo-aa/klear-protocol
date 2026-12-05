// Entry "klear-protocol/react". Draws the same components as the web viewer.
import { useEffect, useRef, useState } from "react";
import { Screen } from "../ui/components/TxCard";
import type { ScreenView } from "../view/model";
import { describeScreen, KlearError } from "./describe.js";
import type { KlearContext, KlearLang, KlearNetwork, KlearResult } from "./types.js";

export interface KlearViewProps {
  xdr: string;
  network: KlearNetwork;
  lang: KlearLang;
  /** "auto" follows the operating system */
  theme?: "light" | "dark" | "auto";
  context?: KlearContext;
  /** called once the cards for the current props are on screen */
  onResult?: (result: KlearResult) => void;
  /** called when there is nothing to show; do not offer to sign as if it had been read */
  onError?: (error: KlearError) => void;
  className?: string;
}

// copy: provisional
const FAILED: Record<KlearLang, Record<KlearError["code"], string>> = {
  es: {
    empty: "No hay ningún XDR para mostrar.",
    invalid: "No se pudo leer: no es un XDR de transacción, de autorización ni una preimagen admitida.",
    failed: "No se pudo interpretar este XDR.",
  },
  "pt-BR": {
    empty: "Não há nenhum XDR para mostrar.",
    invalid: "Não foi possível ler: não é um XDR de transação, de autorização nem uma pré-imagem aceita.",
    failed: "Não foi possível interpretar este XDR.",
  },
  en: {
    empty: "There is no XDR to show.",
    invalid: "Could not read this: not a transaction, authorization entry or supported preimage XDR.",
    failed: "This XDR could not be interpreted.",
  },
};

type Shown = { key: string; screen?: ScreenView; error?: KlearError };

export function KlearView({ xdr, network, lang, theme = "auto", context, onResult, onError, className }: KlearViewProps) {
  // By value, so that an object written inline in the props does not reload on every render.
  const key = JSON.stringify([xdr, network, lang, context ?? null]);
  const [shown, setShown] = useState<Shown>();
  const callbacks = useRef({ onResult, onError });
  callbacks.current = { onResult, onError };
  const done = useRef<{ result?: KlearResult; error?: KlearError }>({});

  useEffect(() => {
    let current = true;
    describeScreen(xdr, { network, lang, context }).then(
      ({ screen, result }) => {
        if (!current) return;
        done.current = { result };
        setShown({ key, screen });
      },
      (e) => {
        if (!current) return;
        const error = e instanceof KlearError ? e : new KlearError("failed", e);
        done.current = { error };
        setShown({ key, error });
      },
    );
    return () => {
      current = false;
    };
  }, [key]);

  // Never show the cards of one XDR while another one is being asked about.
  const fresh = shown?.key === key ? shown : undefined;

  useEffect(() => {
    if (!fresh) return;
    const { result, error } = done.current;
    if (result) callbacks.current.onResult?.(result);
    else if (error) callbacks.current.onError?.(error);
  }, [fresh]);

  return (
    <div className={className ? `klear ${className}` : "klear"} data-theme={theme === "auto" ? undefined : theme} aria-busy={!fresh} aria-live="polite">
      {fresh?.screen && <Screen view={fresh.screen} />}
      {fresh?.error && <p className="warning">{FAILED[lang][fresh.error.code]}</p>}
    </div>
  );
}

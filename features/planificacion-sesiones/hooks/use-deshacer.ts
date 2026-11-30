"use client";

import * as React from "react";

/** Lo escrito seguido, sin pausas de este largo, se deshace de una sola vez. */
const PAUSA_MS = 600;
const MAXIMO = 100;

/** Estado con historial: Ctrl+Z deshace; Ctrl+Y o Ctrl+Mayús+Z rehace (Cmd en Mac). */
export function useDeshacer<T>(inicial: () => T) {
  const [h, setH] = React.useState(() => ({
    pasado: [] as T[],
    actual: inicial(),
    futuro: [] as T[],
    marca: 0,
  }));

  const cambiar = React.useCallback((siguiente: React.SetStateAction<T>) => {
    const ahora = Date.now();
    setH((x) => {
      const actual =
        typeof siguiente === "function" ? (siguiente as (a: T) => T)(x.actual) : siguiente;
      const junto = ahora - x.marca < PAUSA_MS && x.pasado.length > 0;
      return {
        pasado: junto ? x.pasado : [...x.pasado.slice(1 - MAXIMO), x.actual],
        actual,
        futuro: [],
        marca: ahora,
      };
    });
  }, []);

  const mover = React.useCallback((rehacer: boolean) => {
    setH((x) => {
      if (rehacer) {
        const [actual, ...futuro] = x.futuro;
        if (actual === undefined) return x;
        return { pasado: [...x.pasado, x.actual], actual, futuro, marca: 0 };
      }
      const actual = x.pasado.at(-1);
      if (actual === undefined) return x;
      return { pasado: x.pasado.slice(0, -1), actual, futuro: [x.actual, ...x.futuro], marca: 0 };
    });
  }, []);

  React.useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      // Dentro de una ventana emergente el navegador deshace lo suyo
      if ((e.target as HTMLElement | null)?.closest?.('[role="dialog"]')) return;
      const tecla = e.key.toLowerCase();
      const rehacer = tecla === "y" || (tecla === "z" && e.shiftKey);
      if (!rehacer && tecla !== "z") return;
      e.preventDefault();
      mover(rehacer);
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [mover]);

  const historial = {
    deshacer: () => mover(false),
    rehacer: () => mover(true),
    puedeDeshacer: h.pasado.length > 0,
    puedeRehacer: h.futuro.length > 0,
  };
  return [h.actual, cambiar, historial] as const;
}

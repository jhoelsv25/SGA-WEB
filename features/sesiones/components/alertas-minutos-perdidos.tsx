"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AlertaMinutosDocente } from "../types";

const VISIBLES = 8;

/** Anillo de avance: una vuelta completa es el docente con más minutos perdidos. */
function Anillo({ minutos, maximo, grave }: { minutos: number; maximo: number; grave: boolean }) {
  const radio = 22;
  const largo = 2 * Math.PI * radio;
  const avance = Math.min(1, minutos / Math.max(1, maximo));
  return (
    <svg viewBox="0 0 56 56" className="size-14 shrink-0 -rotate-90" aria-hidden="true">
      <circle cx="28" cy="28" r={radio} fill="none" strokeWidth="6" className="stroke-muted" />
      <circle
        cx="28"
        cy="28"
        r={radio}
        fill="none"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={largo}
        strokeDashoffset={largo * (1 - avance)}
        className={grave ? "stroke-destructive" : "stroke-warning"}
      />
    </svg>
  );
}

/** Quienes pasaron el umbral de minutos perdidos, como tarjetas con su medidor y no como una lista de frases. */
export function AlertasMinutosPerdidos({ alertas }: { alertas: readonly AlertaMinutosDocente[] }) {
  const [verTodas, setVerTodas] = React.useState(false);
  const ordenadas = [...alertas].sort((a, b) => b.minutos - a.minutos);
  const maximo = ordenadas[0]?.minutos ?? 1;
  const mostradas = verTodas ? ordenadas : ordenadas.slice(0, VISIBLES);
  return (
    <section aria-label="Minutos perdidos" className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold">Minutos perdidos sobre el umbral</h2>
        <p className="text-muted-foreground text-xs">
          {alertas.length} {alertas.length === 1 ? "docente" : "docentes"} · de mayor a menor
        </p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {mostradas.map((a) => {
          const veces = a.minutos / Math.max(1, a.umbral);
          const grave = veces >= 6;
          return (
            <li
              key={`${a.docenteId}-${a.periodo}`}
              className={cn(
                "border-border/70 bg-card flex items-center gap-3 rounded-2xl border p-3 shadow-xs",
                grave && "border-destructive/30",
              )}
            >
              <div className="relative">
                <Anillo minutos={a.minutos} maximo={maximo} grave={grave} />
                <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold tabular-nums">
                  {a.minutos}
                </span>
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold" title={a.docenteNombre}>
                  {a.docenteNombre}
                </p>
                <p
                  className={cn(
                    "text-xs font-medium",
                    grave ? "text-destructive" : "text-warning-text",
                  )}
                >
                  {a.minutos} min {a.periodo === "dia" ? "hoy" : "esta semana"}
                </p>
                <p className="text-muted-foreground text-xs">
                  Umbral {a.umbral} min · {veces.toFixed(1).replace(".0", "")}×
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      {ordenadas.length > VISIBLES && (
        <Button type="button" variant="ghost" size="sm" onClick={() => setVerTodas((v) => !v)}>
          {verTodas ? "Ver menos" : `Ver los ${ordenadas.length}`}
        </Button>
      )}
    </section>
  );
}

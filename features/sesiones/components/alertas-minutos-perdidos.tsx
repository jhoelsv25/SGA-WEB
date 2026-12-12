"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AlertaMinutosDocente } from "../types";

const VISIBLES = 8;
const PERIODO: Record<AlertaMinutosDocente["periodo"], string> = {
  dia: "Hoy",
  semana: "Esta semana",
};

/** Una línea por periodo: cuánto perdió, cuánto es lo permitido y cuánto se pasó, con una barra y la marca del límite. */
function Periodo({ alerta }: { alerta: AlertaMinutosDocente }) {
  const escala = Math.max(alerta.minutos, alerta.umbral);
  const exceso = Math.max(0, alerta.minutos - alerta.umbral);
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-medium">{PERIODO[alerta.periodo]}</span>
        <span>
          <strong className="text-destructive text-sm tabular-nums">{alerta.minutos} min</strong>
          <span className="text-muted-foreground"> · permitido {alerta.umbral}</span>
        </span>
      </div>
      <div
        className="bg-muted relative h-2 rounded-full"
        role="img"
        aria-label={`${alerta.minutos} minutos perdidos; lo permitido es ${alerta.umbral}`}
      >
        <div
          className="bg-destructive h-full rounded-full"
          style={{ width: `${(alerta.minutos / escala) * 100}%` }}
        />
        <div
          className="bg-foreground absolute -top-0.5 h-3 w-0.5 rounded"
          style={{ left: `${(alerta.umbral / escala) * 100}%` }}
        />
      </div>
      <p className="text-muted-foreground text-xs">Se pasó por {exceso} min</p>
    </div>
  );
}

/** Docentes que pasaron el límite de minutos perdidos: una tarjeta por docente, con hoy y la semana en claro. */
export function AlertasMinutosPerdidos({ alertas }: { alertas: readonly AlertaMinutosDocente[] }) {
  const [verTodas, setVerTodas] = React.useState(false);
  const porDocente = React.useMemo(() => {
    const mapa = new Map<string, { nombre: string; periodos: AlertaMinutosDocente[] }>();
    for (const a of alertas) {
      const actual = mapa.get(a.docenteId) ?? { nombre: a.docenteNombre, periodos: [] };
      actual.periodos.push(a);
      mapa.set(a.docenteId, actual);
    }
    return [...mapa.entries()]
      .map(([id, d]) => ({
        id,
        ...d,
        periodos: d.periodos.sort(
          (x, y) => (x.periodo === "dia" ? -1 : 1) - (y.periodo === "dia" ? -1 : 1),
        ),
        peor: Math.max(...d.periodos.map((p) => p.minutos)),
      }))
      .sort((a, b) => b.peor - a.peor);
  }, [alertas]);
  const mostrados = verTodas ? porDocente : porDocente.slice(0, VISIBLES);

  return (
    <section aria-label="Minutos perdidos" className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold">
            Docentes que pasaron el límite de minutos perdidos
          </h2>
          <p className="text-muted-foreground text-xs">
            La barra roja son los minutos perdidos y la raya negra, lo permitido.
          </p>
        </div>
        <p className="text-muted-foreground text-xs">
          {porDocente.length} {porDocente.length === 1 ? "docente" : "docentes"} · los que más
          perdieron primero
        </p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {mostrados.map((d) => (
          <li
            key={d.id}
            className={cn(
              "border-destructive/25 bg-card space-y-3 rounded-2xl border p-3.5 shadow-xs",
            )}
          >
            <p className="truncate text-sm font-semibold" title={d.nombre}>
              {d.nombre}
            </p>
            {d.periodos.map((p) => (
              <Periodo key={p.periodo} alerta={p} />
            ))}
          </li>
        ))}
      </ul>
      {porDocente.length > VISIBLES && (
        <Button type="button" variant="ghost" size="sm" onClick={() => setVerTodas((v) => !v)}>
          {verTodas ? "Ver menos" : `Ver los ${porDocente.length}`}
        </Button>
      )}
    </section>
  );
}

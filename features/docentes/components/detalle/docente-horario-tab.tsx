"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { DocenteDetalle } from "../../types/docentes.types";

const DIAS_SEMANA = [
  { dia: 1, nombre: "Lunes" },
  { dia: 2, nombre: "Martes" },
  { dia: 3, nombre: "Miércoles" },
  { dia: 4, nombre: "Jueves" },
  { dia: 5, nombre: "Viernes" },
];

export function DocenteHorarioTab({
  horarioSemanal,
}: {
  horarioSemanal: DocenteDetalle["horarioSemanal"];
}) {
  const [seccionFiltro, setSeccionFiltro] = React.useState<string>("");

  const secciones = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const b of horarioSemanal) {
      map.set(b.seccionId, `${b.gradoNumero}.° ${b.seccionNombre}`);
    }
    return Array.from(map.entries()).sort((a, b) =>
      a[1].localeCompare(b[1], "es", { numeric: true }),
    );
  }, [horarioSemanal]);

  const bloquesFiltrados = React.useMemo(
    () =>
      seccionFiltro ? horarioSemanal.filter((b) => b.seccionId === seccionFiltro) : horarioSemanal,
    [horarioSemanal, seccionFiltro],
  );

  if (horarioSemanal.length === 0) {
    return (
      <p className="border-border/70 bg-card text-muted-foreground rounded-2xl border border-dashed p-8 text-center text-sm">
        Sin bloques horarios asignados en el año lectivo vigente.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {secciones.length > 1 && (
        <div className="border-border/70 bg-card flex flex-wrap items-center gap-1.5 rounded-2xl border p-3 shadow-2xs">
          <span className="text-muted-foreground mr-1 text-[11px] font-semibold uppercase">
            Sección:
          </span>
          <button
            type="button"
            onClick={() => setSeccionFiltro("")}
            className={cn(
              "cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-all",
              seccionFiltro === ""
                ? "bg-primary text-primary-foreground shadow-2xs"
                : "bg-muted/60 text-muted-foreground hover:text-foreground",
            )}
          >
            Todas ({horarioSemanal.length})
          </button>
          {secciones.map(([id, etiqueta]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSeccionFiltro(seccionFiltro === id ? "" : id)}
              className={cn(
                "cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-all",
                seccionFiltro === id
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "bg-muted/60 text-muted-foreground hover:text-foreground",
              )}
            >
              {etiqueta}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
        {DIAS_SEMANA.map(({ dia, nombre }) => {
          const bloques = bloquesFiltrados.filter((b) => b.diaSemana === dia);
          return (
            <div
              key={dia}
              className="border-border/70 bg-card overflow-hidden rounded-2xl border shadow-2xs"
            >
              <div className="border-border/60 bg-muted/40 border-b px-3 py-2 text-center text-xs font-bold">
                {nombre}
              </div>
              <div className="space-y-2 p-2.5">
                {bloques.length === 0 ? (
                  <p className="text-muted-foreground py-4 text-center text-[11px]">Sin clases</p>
                ) : (
                  bloques.map((b) => (
                    <Link
                      key={b.id}
                      href={`/admin/horarios?gradoId=${b.gradoId}&seccionId=${b.seccionId}`}
                      className="border-border/60 bg-muted/30 hover:border-primary/50 block rounded-xl border p-2.5 text-xs transition-colors"
                    >
                      <p className="text-primary font-mono text-[11px] font-bold">
                        {b.horaInicio}–{b.horaFin}
                      </p>
                      <p className="text-foreground mt-0.5 font-semibold">{b.cursoNombre}</p>
                      <p className="text-muted-foreground text-[11px]">
                        {b.gradoNumero}.° {b.seccionNombre}
                        {b.aula ? ` · ${b.aula}` : ""}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

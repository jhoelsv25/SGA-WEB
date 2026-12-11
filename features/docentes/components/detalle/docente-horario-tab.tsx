"use client";

import * as React from "react";
import Link from "next/link";
import {
  convertirHoraAMinutos,
  DIAS_SEMANA,
  getContrasteColor,
} from "@/features/horarios/utils/color.utils";
import { cn } from "@/lib/utils";
import type { DocenteDetalle } from "../../types/docentes.types";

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

  const totalHorasFiltradas = React.useMemo(() => {
    const mins = bloquesFiltrados.reduce(
      (acc, b) =>
        acc + Math.max(0, convertirHoraAMinutos(b.horaFin) - convertirHoraAMinutos(b.horaInicio)),
      0,
    );
    return Math.round(mins / 45);
  }, [bloquesFiltrados]);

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
        <div className="border-border/70 bg-card flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3 shadow-2xs">
          <div className="flex flex-wrap items-center gap-1.5">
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
              Todas ({horarioSemanal.length} bloques)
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
          <span className="text-muted-foreground text-[11px] font-medium tabular-nums">
            {bloquesFiltrados.length} bloques · {totalHorasFiltradas} h pedagógicas
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
        {DIAS_SEMANA.map(({ dia, nombre }) => {
          const bloques = bloquesFiltrados.filter((b) => b.diaSemana === dia);
          return (
            <div
              key={dia}
              className="border-border/70 bg-card flex flex-col overflow-hidden rounded-2xl border shadow-2xs"
            >
              <div className="border-border/60 bg-muted/40 flex items-center justify-between border-b px-3 py-2">
                <span className="text-foreground text-xs font-bold tracking-wide uppercase">
                  {nombre}
                </span>
                <span className="text-muted-foreground font-mono text-[10px] font-semibold">
                  {bloques.length}
                </span>
              </div>
              <div className="flex-1 space-y-2 p-2.5">
                {bloques.length === 0 ? (
                  <p className="text-muted-foreground py-6 text-center text-[11px]">Sin clases</p>
                ) : (
                  bloques.map((b) => {
                    const contraste = getContrasteColor(b.colorHex);
                    const duracionMin = Math.max(
                      0,
                      convertirHoraAMinutos(b.horaFin) - convertirHoraAMinutos(b.horaInicio),
                    );
                    const esBloqueLargo = duracionMin >= 80;

                    return (
                      <Link
                        key={b.id}
                        href={`/admin/horarios?gradoId=${b.gradoId}&seccionId=${b.seccionId}`}
                        style={{
                          backgroundColor: contraste.backgroundColor,
                          color: contraste.color,
                          borderColor: contraste.borderColor,
                        }}
                        className={cn(
                          "group flex flex-col justify-between rounded-xl border p-2.5 text-xs shadow-xs transition-all hover:shadow-md hover:brightness-95",
                          esBloqueLargo ? "min-h-24" : "min-h-20",
                        )}
                      >
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-1.5">
                            <p className="leading-snug font-bold">{b.cursoNombre}</p>
                            {duracionMin > 0 && (
                              <span className="shrink-0 rounded-md bg-black/15 px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap">
                                {duracionMin} min
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-semibold opacity-90">
                            {b.gradoNumero}.° {b.seccionNombre}
                            {b.aula ? ` · ${b.aula}` : ""}
                          </p>
                        </div>

                        <p className="mt-2 font-mono text-[11px] font-semibold tracking-tight opacity-90">
                          {b.horaInicio} – {b.horaFin}
                        </p>
                      </Link>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

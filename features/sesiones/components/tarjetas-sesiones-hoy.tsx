"use client";

import Link from "next/link";
import { StatusBadge } from "@/components/common/status-badge";
import { cn } from "@/lib/utils";
import {
  AccionesSesionHoy,
  type SesionesHoyColumnsOptions,
} from "../views/columns/sesiones-hoy-columns";
import type { EstadoSesion, SesionPanel } from "../types";
import { EstadoSesionBadge, HorasFirmadas } from "./estado-sesion";

export const COLOR_ESTADO_SESION: Record<EstadoSesion, string> = {
  pendiente: "border-border bg-muted/40",
  en_curso: "border-sky-500/50 bg-sky-500/10",
  cumplida: "border-emerald-500/50 bg-emerald-500/10",
  parcial: "border-amber-500/50 bg-amber-500/10",
  no_cumplida: "border-red-500/40 bg-red-500/10",
  justificada: "border-violet-500/40 bg-violet-500/10",
  reprogramada: "border-border bg-muted/40",
};

const hhmm = (hora: string) => hora.slice(0, 5);

/**
 * Las sesiones del día como un horario: una franja por bloque horario y, dentro, una tarjeta por docente con
 * su estado, firmas y acciones (las mismas de la tabla).
 */
export function TarjetasSesionesHoy({
  sesiones,
  opciones,
  onSeleccionar,
}: {
  sesiones: readonly SesionPanel[];
  opciones: SesionesHoyColumnsOptions;
  onSeleccionar: (sesion: SesionPanel) => void;
}) {
  const franjas = [
    ...new Set(sesiones.map((s) => `${hhmm(s.horaInicio)}–${hhmm(s.horaFin)}`)),
  ].sort();

  if (franjas.length === 0) {
    return (
      <p className="border-border/80 bg-card text-muted-foreground rounded-2xl border border-dashed p-10 text-center text-sm">
        No se encontraron sesiones.
      </p>
    );
  }

  return (
    <div className="space-y-5">
      {franjas.map((franja) => {
        const deLaFranja = sesiones.filter(
          (s) => `${hhmm(s.horaInicio)}–${hhmm(s.horaFin)}` === franja,
        );
        return (
          <section key={franja} className="space-y-2">
            <h3 className="flex items-center gap-2 font-mono text-sm font-semibold">
              {franja}
              <span className="text-muted-foreground font-sans text-xs font-normal">
                {deLaFranja.length} {deLaFranja.length === 1 ? "sesión" : "sesiones"}
              </span>
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {deLaFranja.map((s) => (
                <article
                  key={s.id}
                  tabIndex={0}
                  aria-label={`Ver el detalle de ${s.cursoNombre}, ${s.seccionNombre}`}
                  onClick={() => onSeleccionar(s)}
                  onKeyDown={(e) => e.key === "Enter" && onSeleccionar(s)}
                  className={cn(
                    "flex cursor-pointer flex-col gap-2 rounded-2xl border p-3.5 text-sm shadow-xs transition-shadow hover:shadow-md",
                    COLOR_ESTADO_SESION[s.estado],
                    s.alerta && "ring-destructive/50 ring-2",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="leading-tight font-semibold">{s.cursoNombre}</p>
                      <p className="text-muted-foreground text-xs">{s.seccionNombre}</p>
                    </div>
                    <div
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      <AccionesSesionHoy sesion={s} opciones={opciones} />
                    </div>
                  </div>
                  <div className="text-xs">
                    <p className="font-medium">{s.docenteNombre}</p>
                    {s.docenteTitularNombre && (
                      <p className="text-muted-foreground">Reemplaza a {s.docenteTitularNombre}</p>
                    )}
                  </div>
                  <p className="line-clamp-2 text-xs" title={s.tema ?? undefined}>
                    {s.tema ?? <span className="text-muted-foreground">Sin tema registrado</span>}
                  </p>
                  <HorasFirmadas sesion={s} />
                  <div className="mt-auto flex flex-wrap items-center gap-1.5">
                    <EstadoSesionBadge sesion={s} />
                    {s.alerta && (
                      <StatusBadge tone="danger" size="sm">
                        Sin firma
                      </StatusBadge>
                    )}
                    {s.planificacion ? (
                      <Link
                        href={`/admin/sesiones-hoy/planificacion/${s.planificacion.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-primary text-xs font-medium underline-offset-2 hover:underline"
                      >
                        Ver sesión planificada
                      </Link>
                    ) : (
                      <StatusBadge tone="neutral" size="sm">
                        Sin planificación
                      </StatusBadge>
                    )}
                  </div>
                  {s.alertaSalida && (
                    <p role="alert" className="text-warning-text text-xs font-medium">
                      {s.alertaSalida}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

"use client";

import * as React from "react";
import { AlertCircleIcon, Award01Icon, FileEditIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { StatusBadge } from "@/components/common/status-badge";
import { cn } from "@/lib/utils";
import type {
  EstudianteDetalleIncidenciaItem,
  EstudianteDetalleObservacionItem,
} from "../../types/estudiante-detalle.types";

type SubVista = "incidencias" | "observaciones";

export function EstudianteConductaTab({
  incidencias,
  observaciones,
}: {
  incidencias: EstudianteDetalleIncidenciaItem[];
  observaciones: EstudianteDetalleObservacionItem[];
}) {
  const [subVista, setSubVista] = React.useState<SubVista>("incidencias");
  const [filtroTipo, setFiltroTipo] = React.useState<"todos" | "merito" | "falta">("todos");

  const incidenciasFiltradas = React.useMemo(() => {
    if (filtroTipo === "todos") return incidencias;
    return incidencias.filter((i) => i.tipo === filtroTipo);
  }, [incidencias, filtroTipo]);

  return (
    <div className="border-border/70 bg-card space-y-4 rounded-2xl border p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="bg-muted/50 inline-flex rounded-xl p-1">
          <button
            type="button"
            onClick={() => setSubVista("incidencias")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
              subVista === "incidencias"
                ? "bg-background text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <HugeiconsIcon icon={Award01Icon} className="size-3.5" />
            <span>Incidencias ({incidencias.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubVista("observaciones")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
              subVista === "observaciones"
                ? "bg-background text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <HugeiconsIcon icon={FileEditIcon} className="size-3.5" />
            <span>Observaciones ({observaciones.length})</span>
          </button>
        </div>

        {subVista === "incidencias" ? (
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: "todos", label: "Todas" },
                { id: "merito", label: "Méritos" },
                { id: "falta", label: "Faltas" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFiltroTipo(f.id)}
                className={cn(
                  "cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors",
                  filtroTipo === f.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/60 text-muted-foreground hover:bg-muted",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {subVista === "incidencias" ? (
        incidenciasFiltradas.length === 0 ? (
          <div className="border-border/60 text-muted-foreground flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed py-10 text-center text-xs">
            <HugeiconsIcon icon={AlertCircleIcon} className="size-6 opacity-40" />
            <p>No hay incidencias de conducta registradas.</p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {incidenciasFiltradas.map((inc) => (
              <li
                key={inc.id}
                className="border-border/60 bg-muted/15 space-y-2 rounded-xl border p-3.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge tone={inc.tipo === "merito" ? "success" : "danger"} size="sm" dot>
                      {inc.tipo === "merito" ? "Mérito" : "Falta"}
                    </StatusBadge>
                    {inc.gravedad ? (
                      <StatusBadge
                        tone={inc.gravedad === "muy_grave" ? "danger" : "warning"}
                        size="sm"
                      >
                        {inc.gravedad.replace("_", " ")}
                      </StatusBadge>
                    ) : null}
                    <span className="text-foreground font-bold">{inc.categoria}</span>
                  </div>
                  <span className="text-muted-foreground font-mono text-[11px]">
                    {inc.fecha} · {inc.periodoNombre}
                  </span>
                </div>

                <p className="text-foreground/90 leading-relaxed">{inc.descripcion}</p>

                {inc.medidasTomadas ? (
                  <p className="text-muted-foreground">
                    <strong className="text-foreground font-semibold">Medidas: </strong>
                    {inc.medidasTomadas}
                  </p>
                ) : null}

                <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
                  <span>Registrado por: {inc.registradoPorNombre}</span>
                  {inc.apoderadoNotificado ? (
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      Apoderado notificado
                    </span>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )
      ) : observaciones.length === 0 ? (
        <div className="border-border/60 text-muted-foreground flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed py-10 text-center text-xs">
          <HugeiconsIcon icon={FileEditIcon} className="size-6 opacity-40" />
          <p>No hay observaciones registradas para este estudiante.</p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {observaciones.map((obs) => (
            <li
              key={obs.id}
              className="border-border/60 bg-muted/15 space-y-2 rounded-xl border p-3.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <StatusBadge tone="info" size="sm">
                    {obs.tipo}
                  </StatusBadge>
                  {obs.esConfidencial ? (
                    <StatusBadge tone="warning" size="sm">
                      Confidencial
                    </StatusBadge>
                  ) : null}
                </div>
                <span className="text-muted-foreground font-mono text-[11px]">{obs.fecha}</span>
              </div>

              <p className="text-foreground/90 leading-relaxed">{obs.observacion}</p>

              {obs.seguimiento ? (
                <p className="text-muted-foreground">
                  <strong className="text-foreground font-semibold">Seguimiento: </strong>
                  {obs.seguimiento}
                </p>
              ) : null}

              <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
                <span>Registrado por: {obs.registradoPorNombre}</span>
                {obs.derivadoA ? <span>Derivado a: {obs.derivadoA}</span> : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

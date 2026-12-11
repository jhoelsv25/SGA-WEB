"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Clock01Icon } from "@hugeicons/core-free-icons";
import { StatusBadge } from "@/components/common/status-badge";
import { formatDate } from "@/lib/formatters/date";
import { urlDeArchivo } from "../../api";
import type { Tarea } from "../../types";

export interface MetricasEntregas {
  total: number;
  entregadas: number;
  calificadas: number;
  pendientes: number;
  sinEntregar: number;
  promedio: number | null;
}

export function EntregasResumenHeader({
  tarea,
  metricas,
}: {
  tarea: Tarea;
  metricas: MetricasEntregas;
}) {
  return (
    <div className="bg-card rounded-2xl border p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="brand">{tarea.tipo.toUpperCase()}</StatusBadge>
            {tarea.estado === "publicada" ? (
              <StatusBadge tone="success">Publicada</StatusBadge>
            ) : (
              <StatusBadge tone="neutral">Borrador</StatusBadge>
            )}
            <span className="text-muted-foreground flex items-center gap-1 text-xs">
              <HugeiconsIcon icon={Clock01Icon} size={14} />
              Límite: {formatDate(tarea.fechaLimite)}
            </span>
          </div>
          <h1 className="text-foreground text-xl font-bold tracking-tight sm:text-2xl">
            {tarea.titulo}
          </h1>
          {tarea.instrucciones && (
            <p className="text-muted-foreground line-clamp-2 text-xs sm:text-sm">
              {tarea.instrucciones}
            </p>
          )}
          {tarea.adjuntos && tarea.adjuntos.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {tarea.adjuntos.map((adj, idx) => (
                <a
                  key={`${adj.url}-${idx}`}
                  href={urlDeArchivo(adj.url)}
                  target="_blank"
                  rel="noreferrer"
                  className="border-primary/25 bg-primary/5 text-primary hover:bg-primary/10 inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition-colors"
                >
                  <span className="max-w-52 truncate">{adj.nombre || "Archivo adjunto"}</span>
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          <div className="bg-muted/40 rounded-xl border p-2.5 text-center">
            <span className="text-muted-foreground block text-[11px] font-medium">Estudiantes</span>
            <span className="text-foreground text-base font-bold">{metricas.total}</span>
          </div>
          <div className="bg-muted/40 rounded-xl border p-2.5 text-center">
            <span className="text-muted-foreground block text-[11px] font-medium">Entregados</span>
            <span className="text-primary text-base font-bold">{metricas.entregadas}</span>
          </div>
          <div className="bg-muted/40 rounded-xl border p-2.5 text-center">
            <span className="text-muted-foreground block text-[11px] font-medium">
              Por calificar
            </span>
            <span className="text-base font-bold text-amber-600">{metricas.pendientes}</span>
          </div>
          <div className="bg-muted/40 rounded-xl border p-2.5 text-center">
            <span className="text-muted-foreground block text-[11px] font-medium">Promedio</span>
            <span className="text-foreground text-base font-bold">
              {metricas.promedio !== null ? `${metricas.promedio.toFixed(1)}` : "—"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

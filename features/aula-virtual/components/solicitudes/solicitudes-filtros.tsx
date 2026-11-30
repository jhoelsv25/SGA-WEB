"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { Input } from "@/components/ui/input";
import type { MetricasSolicitudes } from "./solicitudes-kpis";

export type FiltroEstadoSolicitud = "todas" | "solicitada" | "aprobada" | "rechazada";

export function SolicitudesFiltros({
  busqueda,
  filtroEstado,
  metricas,
  onBusquedaChange,
  onFiltroEstadoChange,
}: {
  busqueda: string;
  filtroEstado: FiltroEstadoSolicitud;
  metricas: MetricasSolicitudes;
  onBusquedaChange: (valor: string) => void;
  onFiltroEstadoChange: (estado: FiltroEstadoSolicitud) => void;
}) {
  return (
    <div className="border-border/80 bg-card flex flex-col justify-between gap-3 rounded-2xl border p-4 shadow-xs sm:flex-row sm:items-center">
      <div className="relative max-w-md min-w-60 flex-1">
        <HugeiconsIcon
          icon={Search01Icon}
          size={16}
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
        />
        <Input
          placeholder="Buscar docente, curso, material o motivo..."
          value={busqueda}
          onChange={(e) => onBusquedaChange(e.target.value)}
          className="h-9 rounded-xl pr-3 pl-9 text-xs"
        />
      </div>

      <div className="bg-muted/60 flex flex-wrap items-center rounded-xl p-0.5 text-xs">
        <button
          type="button"
          onClick={() => onFiltroEstadoChange("todas")}
          className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
            filtroEstado === "todas"
              ? "bg-card text-foreground font-semibold shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Todas ({metricas.total})
        </button>
        <button
          type="button"
          onClick={() => onFiltroEstadoChange("solicitada")}
          className={`flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
            filtroEstado === "solicitada"
              ? "bg-card font-semibold text-amber-700 shadow-xs dark:text-amber-400"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {metricas.pendientes > 0 && <span className="size-1.5 rounded-full bg-amber-500" />}
          <span>Pendientes ({metricas.pendientes})</span>
        </button>
        <button
          type="button"
          onClick={() => onFiltroEstadoChange("aprobada")}
          className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
            filtroEstado === "aprobada"
              ? "bg-card font-semibold text-emerald-700 shadow-xs dark:text-emerald-400"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Aprobadas ({metricas.aprobadas})
        </button>
        <button
          type="button"
          onClick={() => onFiltroEstadoChange("rechazada")}
          className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
            filtroEstado === "rechazada"
              ? "bg-card text-foreground font-semibold shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Rechazadas ({metricas.rechazadas})
        </button>
      </div>
    </div>
  );
}

"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertCircleIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  FileEditIcon,
} from "@hugeicons/core-free-icons";

export interface MetricasSolicitudes {
  total: number;
  pendientes: number;
  aprobadas: number;
  rechazadas: number;
}

export function SolicitudesKpis({ metricas }: { metricas: MetricasSolicitudes }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div className="border-border/80 bg-card flex flex-col justify-between rounded-2xl border p-4 shadow-xs">
        <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
          <HugeiconsIcon icon={FileEditIcon} size={15} />
          <span>Total solicitudes</span>
        </span>
        <p className="text-foreground mt-2 text-2xl font-extrabold tracking-tight">
          {metricas.total}
        </p>
        <span className="text-muted-foreground/80 text-[11px]">En el año académico</span>
      </div>

      <div
        className={`flex flex-col justify-between rounded-2xl border p-4 shadow-xs ${
          metricas.pendientes > 0
            ? "border-amber-500/30 bg-amber-500/5 text-amber-700 dark:text-amber-400"
            : "border-border/80 bg-card text-muted-foreground"
        }`}
      >
        <span className="flex items-center gap-1.5 text-xs font-medium">
          <HugeiconsIcon icon={Clock01Icon} size={15} />
          <span>Pendientes</span>
        </span>
        <p
          className={`mt-2 text-2xl font-extrabold tracking-tight ${
            metricas.pendientes > 0 ? "text-amber-700 dark:text-amber-400" : "text-foreground"
          }`}
        >
          {metricas.pendientes}
        </p>
        <span className="text-[11px]">
          {metricas.pendientes > 0 ? "Requieren revisión directiva" : "Al día"}
        </span>
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 shadow-xs">
        <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <HugeiconsIcon icon={CheckmarkCircle02Icon} size={15} />
          <span>Aprobadas</span>
        </span>
        <p className="mt-2 text-2xl font-extrabold tracking-tight text-emerald-700 dark:text-emerald-400">
          {metricas.aprobadas}
        </p>
        <span className="text-[11px] text-emerald-600/80 dark:text-emerald-400/80">
          Fecha reprogramada
        </span>
      </div>

      <div className="border-border/80 bg-card flex flex-col justify-between rounded-2xl border p-4 shadow-xs">
        <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
          <HugeiconsIcon icon={AlertCircleIcon} size={15} />
          <span>Rechazadas</span>
        </span>
        <p className="text-foreground mt-2 text-2xl font-extrabold tracking-tight">
          {metricas.rechazadas}
        </p>
        <span className="text-muted-foreground/80 text-[11px]">Con respuesta motivada</span>
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { AlertCircleIcon } from "@hugeicons/core-free-icons";

export interface MisEstudiantesKpisProps {
  total: number;
  secciones: number;
  conAlerta: number;
  sinApoderado: number;
  soloConAlerta: boolean;
  onToggleSoloConAlerta: () => void;
}

export function MisEstudiantesKpis({
  total,
  secciones,
  conAlerta,
  sinApoderado,
  soloConAlerta,
  onToggleSoloConAlerta,
}: MisEstudiantesKpisProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div className="border-border/80 bg-card flex flex-col justify-between rounded-2xl border p-4 shadow-xs">
        <span className="text-muted-foreground text-xs font-medium">Mis estudiantes</span>
        <p className="text-foreground mt-2 text-2xl font-extrabold tracking-tight">{total}</p>
        <span className="text-muted-foreground/80 text-[11px]">Matriculados activos</span>
      </div>

      <div className="border-border/80 bg-card flex flex-col justify-between rounded-2xl border p-4 shadow-xs">
        <span className="text-muted-foreground text-xs font-medium">Secciones asignadas</span>
        <p className="text-foreground mt-2 text-2xl font-extrabold tracking-tight">{secciones}</p>
        <span className="text-muted-foreground/80 text-[11px]">En el año lectivo</span>
      </div>

      <button
        type="button"
        onClick={onToggleSoloConAlerta}
        className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left shadow-xs transition-colors ${
          soloConAlerta || conAlerta > 0
            ? "border-amber-500/35 bg-amber-500/10"
            : "border-border/80 bg-card"
        }`}
      >
        <span className="flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-300">
          <HugeiconsIcon icon={AlertCircleIcon} size={14} />
          <span>Alertas aula (salud / NEE)</span>
        </span>
        <p className="mt-2 text-2xl font-extrabold tracking-tight text-amber-800 dark:text-amber-200">
          {conAlerta}
        </p>
        <span className="text-[11px] text-amber-700/80 dark:text-amber-300/80">
          {soloConAlerta ? "Filtro activo · clic para ver todos" : "Clic para filtrar"}
        </span>
      </button>

      <div className="border-border/80 bg-card flex flex-col justify-between rounded-2xl border p-4 shadow-xs">
        <span className="text-muted-foreground text-xs font-medium">Sin apoderado</span>
        <p className="text-foreground mt-2 text-2xl font-extrabold tracking-tight">
          {sinApoderado}
        </p>
        <span className="text-muted-foreground/80 text-[11px]">
          {sinApoderado > 0 ? "Avisar a secretaría" : "Todos con contacto"}
        </span>
      </div>
    </div>
  );
}

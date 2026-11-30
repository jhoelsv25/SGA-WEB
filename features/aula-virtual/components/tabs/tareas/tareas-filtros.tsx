"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SelectOption } from "@/components/common/select";
import { ESTADOS_FILTRO_TAREA, TIPOS_FILTRO_TAREA } from "./tarea-tipo.config";

export interface TareasFiltrosProps {
  busqueda: string;
  onBusquedaChange: (valor: string) => void;
  tipoFiltro: string;
  onTipoFiltroChange: (valor: string) => void;
  estadoFiltro: string;
  onEstadoFiltroChange: (valor: string) => void;
  puedeAdministrar: boolean;
  onNuevaEvaluacion: () => void;
}

export function TareasFiltros({
  busqueda,
  onBusquedaChange,
  tipoFiltro,
  onTipoFiltroChange,
  estadoFiltro,
  onEstadoFiltroChange,
  puedeAdministrar,
  onNuevaEvaluacion,
}: TareasFiltrosProps) {
  return (
    <div className="border-border/80 bg-card flex flex-col justify-between gap-3.5 rounded-2xl border p-4 shadow-xs sm:flex-row sm:items-center">
      <div className="flex flex-1 flex-wrap items-center gap-2.5">
        <div className="relative min-w-56 flex-1 sm:max-w-xs">
          <HugeiconsIcon
            icon={Search01Icon}
            size={16}
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
          />
          <Input
            placeholder="Buscar por título o instrucción..."
            value={busqueda}
            onChange={(e) => onBusquedaChange(e.target.value)}
            className="h-9 rounded-xl pr-3 pl-9 text-xs"
          />
        </div>

        <div className="w-40">
          <SelectOption
            options={TIPOS_FILTRO_TAREA}
            value={tipoFiltro}
            onSelect={onTipoFiltroChange}
            placeholder="Tipo"
            className="h-9 text-xs"
          />
        </div>

        {puedeAdministrar && (
          <div className="w-40">
            <SelectOption
              options={ESTADOS_FILTRO_TAREA}
              value={estadoFiltro}
              onSelect={onEstadoFiltroChange}
              placeholder="Estado"
              className="h-9 text-xs"
            />
          </div>
        )}
      </div>

      {puedeAdministrar && (
        <Button
          type="button"
          className="h-9 gap-1.5 rounded-xl text-xs font-semibold shadow-xs"
          onClick={onNuevaEvaluacion}
        >
          <HugeiconsIcon icon={Add01Icon} size={15} />
          <span>Nueva evaluación</span>
        </Button>
      )}
    </div>
  );
}

"use client";

import { SelectOption } from "@/components/common/select";
import type { Bimestre } from "@/features/anio-escolar/types";

export interface MisIndicadoresFiltroProps {
  bimestres: Bimestre[];
  periodoSeleccionado?: string;
  onPeriodoChange: (periodoId?: string) => void;
  className?: string;
}

/**
 * Filtro selector de bimestre para los indicadores propios del docente.
 */
export function MisIndicadoresFiltro({
  bimestres,
  periodoSeleccionado,
  onPeriodoChange,
  className = "",
}: MisIndicadoresFiltroProps) {
  const valorSelect = periodoSeleccionado ?? "todos";

  const handleValueChange = (valor: string) => {
    if (valor === "todos") {
      onPeriodoChange(undefined);
    } else {
      onPeriodoChange(valor);
    }
  };

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <span className="text-muted-foreground shrink-0 text-xs font-medium">Período académico:</span>
      <div className="w-[230px]">
        <SelectOption
          options={[
            { value: "todos", label: "Todo el año académico" },
            ...bimestres.map((b) => ({
              value: b.id,
              label: `Bimestre ${b.nombre}${b.estado === "en_curso" ? " (en curso)" : ""}`,
            })),
          ]}
          value={valorSelect}
          onSelect={handleValueChange}
          placeholder="Seleccionar período"
        />
      </div>
    </div>
  );
}

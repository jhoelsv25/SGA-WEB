"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/common/status-badge";
import { formatDate } from "@/lib/formatters/date";
import type { EstudianteRoster } from "./entregas.types";
import type { MetricasEntregas } from "./entregas-resumen-header";

export type FiltroEstadoEntregas = "todos" | "por_calificar" | "calificados" | "sin_entregar";

export function EntregasRosterPanel({
  estudiantesFiltrados,
  estudianteSeleccionadoId,
  busqueda,
  filtroEstado,
  metricas,
  onBusquedaChange,
  onFiltroEstadoChange,
  onSeleccionarEstudiante,
}: {
  estudiantesFiltrados: EstudianteRoster[];
  estudianteSeleccionadoId: string;
  busqueda: string;
  filtroEstado: FiltroEstadoEntregas;
  metricas: MetricasEntregas;
  onBusquedaChange: (valor: string) => void;
  onFiltroEstadoChange: (estado: FiltroEstadoEntregas) => void;
  onSeleccionarEstudiante: (id: string) => void;
}) {
  return (
    <div className="bg-card space-y-3 rounded-2xl border p-4 shadow-xs lg:col-span-5 xl:col-span-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold tracking-tight">Estudiantes de la sección</h2>
        <span className="text-muted-foreground text-xs font-semibold">
          {estudiantesFiltrados.length} listados
        </span>
      </div>

      <div className="relative">
        <HugeiconsIcon
          icon={Search01Icon}
          size={16}
          className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2"
        />
        <Input
          value={busqueda}
          onChange={(e) => onBusquedaChange(e.target.value)}
          placeholder="Buscar por apellido, nombre o código..."
          className="h-9 pl-9 text-xs"
        />
      </div>

      <div className="flex flex-wrap gap-1.5 pt-1">
        <Button
          type="button"
          variant={filtroEstado === "todos" ? "default" : "outline"}
          size="sm"
          className="h-7 rounded-lg px-2.5 text-xs"
          onClick={() => onFiltroEstadoChange("todos")}
        >
          Todos ({metricas.total})
        </Button>
        <Button
          type="button"
          variant={filtroEstado === "por_calificar" ? "default" : "outline"}
          size="sm"
          className="h-7 rounded-lg px-2.5 text-xs"
          onClick={() => onFiltroEstadoChange("por_calificar")}
        >
          Por calificar ({metricas.pendientes})
        </Button>
        <Button
          type="button"
          variant={filtroEstado === "calificados" ? "default" : "outline"}
          size="sm"
          className="h-7 rounded-lg px-2.5 text-xs"
          onClick={() => onFiltroEstadoChange("calificados")}
        >
          Calificados ({metricas.calificadas})
        </Button>
        <Button
          type="button"
          variant={filtroEstado === "sin_entregar" ? "default" : "outline"}
          size="sm"
          className="h-7 rounded-lg px-2.5 text-xs"
          onClick={() => onFiltroEstadoChange("sin_entregar")}
        >
          Sin entregar ({metricas.sinEntregar})
        </Button>
      </div>

      <div className="max-h-150 space-y-1.5 overflow-y-auto pr-1">
        {estudiantesFiltrados.length === 0 ? (
          <div className="text-muted-foreground py-10 text-center text-xs">
            No hay estudiantes con el filtro seleccionado.
          </div>
        ) : (
          estudiantesFiltrados.map((est) => {
            const idClave = est.estudianteId || est.matriculaId;
            const isSelected = idClave === estudianteSeleccionadoId;

            return (
              <button
                key={idClave}
                type="button"
                onClick={() => onSeleccionarEstudiante(idClave)}
                className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition-all ${
                  isSelected
                    ? "border-primary bg-primary/10 ring-primary/20 shadow-xs ring-2"
                    : "hover:bg-muted/50 border-border bg-card"
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-semibold">{est.nombre}</span>
                    {est.intentos.length > 1 && (
                      <span className="bg-primary/10 text-primary shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold">
                        {est.intentos.length} intentos
                      </span>
                    )}
                  </div>
                  <div className="text-muted-foreground flex items-center gap-2 pt-0.5 text-[11px]">
                    {est.codigo && <span>{est.codigo}</span>}
                    {est.entrega?.entregadaEn && (
                      <span>· {formatDate(est.entrega.entregadaEn)}</span>
                    )}
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  {est.estado === "calificada" && (
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {est.notaConsolidada !== null
                        ? `Nota: ${est.notaConsolidada.toFixed(1)}`
                        : "Calificada"}
                    </span>
                  )}
                  {est.estado === "entregada" && <StatusBadge tone="brand">Entregó</StatusBadge>}
                  {est.estado === "devuelta" && <StatusBadge tone="warning">Devuelta</StatusBadge>}
                  {est.estado === "sin_entregar" && (
                    <span className="text-muted-foreground text-[11px]">Sin entregar</span>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

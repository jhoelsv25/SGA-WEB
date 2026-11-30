"use client";

import * as React from "react";
import { StatusBadge } from "@/components/common/status-badge";
import { cn } from "@/lib/utils";
import { ESTADOS_ASISTENCIA_CONFIG, OPCIONES_DOCENTE } from "../consts";
import type { EstadoAsistencia, EstadoMarcableDocente, EstudianteListaAsistencia } from "../types";

interface ListaAsistenciaSesionProps {
  estudiantes: EstudianteListaAsistencia[];
  estados: Record<string, EstadoAsistencia>;
  editable: boolean;
  onCambiar: (matriculaId: string, estado: EstadoMarcableDocente) => void;
}

export function ListaAsistenciaSesion({
  estudiantes,
  estados,
  editable,
  onCambiar,
}: ListaAsistenciaSesionProps) {
  return (
    <ul className="divide-border/60 divide-y" aria-label="Estudiantes de la sección">
      {estudiantes.map((e, indice) => {
        const estado = estados[e.matriculaId] ?? "presente";
        const justificada = estado === "falta_justificada";
        return (
          <li key={e.matriculaId} className="flex flex-wrap items-center gap-3 py-2.5">
            <span className="text-muted-foreground w-6 text-right text-xs tabular-nums">
              {indice + 1}
            </span>
            <div className="min-w-0 flex-1 basis-40 space-y-1">
              <p className="text-sm font-medium wrap-break-word">{e.nombreCompleto}</p>
              {e.noMarcoIngreso && (
                <StatusBadge tone="warning" size="sm">
                  No marcó ingreso
                </StatusBadge>
              )}
            </div>
            {justificada ? (
              <StatusBadge tone="info" size="sm">
                {ESTADOS_ASISTENCIA_CONFIG.falta_justificada.label}
              </StatusBadge>
            ) : (
              <div
                role="radiogroup"
                aria-label={`Asistencia de ${e.nombreCompleto}`}
                className="flex gap-2"
              >
                {OPCIONES_DOCENTE.map((opcion) => (
                  <button
                    key={opcion.value}
                    type="button"
                    role="radio"
                    aria-checked={estado === opcion.value}
                    aria-label={opcion.label}
                    title={opcion.label}
                    disabled={!editable}
                    onClick={() => onCambiar(e.matriculaId, opcion.value)}
                    className={cn(
                      "size-11 rounded-full border-2 text-sm font-bold transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-60",
                      estado === opcion.value ? opcion.activo : opcion.inactivo,
                    )}
                  >
                    {opcion.letra}
                  </button>
                ))}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

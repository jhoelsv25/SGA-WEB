"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Activity01Icon,
  CheckmarkCircle02Icon,
  Delete02Icon,
  FileEditIcon,
  LockIcon,
  Task01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import type { Tarea } from "../../../types";

export interface TareaCardAccionesProps {
  tarea: Tarea;
  puedeAdministrar: boolean;
  soloLectura: boolean;
  publicando: boolean;
  cerrando: boolean;
  onVerEntregas: (tarea: Tarea) => void;
  onVerActividad: (tarea: Tarea) => void;
  onPublicar: (tareaId: string) => void;
  onSolicitarCerrar: (tarea: Tarea) => void;
  onEditar: (tarea: Tarea) => void;
  onSolicitarEliminar: (tarea: Tarea) => void;
  onAbrirEstudiante: (tarea: Tarea) => void;
}

export function TareaCardAcciones({
  tarea,
  puedeAdministrar,
  soloLectura,
  publicando,
  cerrando,
  onVerEntregas,
  onVerActividad,
  onPublicar,
  onSolicitarCerrar,
  onEditar,
  onSolicitarEliminar,
  onAbrirEstudiante,
}: TareaCardAccionesProps) {
  const miEntrega = tarea.miEntrega;

  if (puedeAdministrar) {
    return (
      <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8.5 gap-1.5 rounded-xl text-xs font-medium"
          onClick={() => onVerEntregas(tarea)}
        >
          <HugeiconsIcon icon={UserGroupIcon} size={14} />
          <span>Entregas</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8.5 gap-1.5 rounded-xl text-xs font-medium"
          onClick={() => onVerActividad(tarea)}
        >
          <HugeiconsIcon icon={Activity01Icon} size={14} />
          <span className="hidden md:inline">Actividad</span>
        </Button>

        {tarea.estado === "borrador" && (
          <Button
            type="button"
            size="sm"
            className="h-8.5 gap-1.5 rounded-xl text-xs font-semibold"
            onClick={() => onPublicar(tarea.id)}
            disabled={publicando}
          >
            <HugeiconsIcon icon={CheckmarkCircle02Icon} size={14} />
            <span>Publicar</span>
          </Button>
        )}

        {tarea.estado === "publicada" && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8.5 gap-1.5 rounded-xl text-xs font-medium text-amber-600 hover:text-amber-700"
            onClick={() => onSolicitarCerrar(tarea)}
            disabled={cerrando}
          >
            <HugeiconsIcon icon={LockIcon} size={14} />
            <span>Cerrar</span>
          </Button>
        )}

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8.5 gap-1.5 rounded-xl text-xs font-medium"
          onClick={() => onEditar(tarea)}
        >
          <HugeiconsIcon icon={FileEditIcon} size={14} />
          <span>Editar</span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-destructive hover:bg-destructive/10 h-8.5 rounded-xl text-xs"
          onClick={() => onSolicitarEliminar(tarea)}
        >
          <HugeiconsIcon icon={Delete02Icon} size={14} />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
      <Button
        type="button"
        variant={miEntrega || soloLectura ? "outline" : "default"}
        size="sm"
        className="min-h-9 gap-1.5"
        onClick={() => onAbrirEstudiante(tarea)}
      >
        {soloLectura ? (
          <>
            <HugeiconsIcon icon={Task01Icon} size={16} />
            Ver detalle y entrega
          </>
        ) : miEntrega?.estado === "calificada" ? (
          <>
            <HugeiconsIcon icon={CheckmarkCircle02Icon} size={16} />
            Ver retroalimentación
          </>
        ) : miEntrega?.estado === "en_progreso" ? (
          <>
            <HugeiconsIcon icon={FileEditIcon} size={16} />
            Continuar evaluación
          </>
        ) : miEntrega ? (
          <>
            <HugeiconsIcon icon={FileEditIcon} size={16} />
            {tarea.tipo === "cuestionario" || tarea.tipo === "examen"
              ? "Ver intento"
              : "Modificar entrega"}
          </>
        ) : (
          <>
            <HugeiconsIcon icon={Task01Icon} size={16} />
            {tarea.tipo === "cuestionario" || tarea.tipo === "examen"
              ? "Comenzar evaluación"
              : "Entregar tarea"}
          </>
        )}
      </Button>
    </div>
  );
}

"use client";

import * as React from "react";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import type { Tarea, Unidad } from "../../../types";
import {
  ActividadRecursoModal,
  type RecursoActividadTarget,
} from "../../modals/actividad-recurso-modal";
import { EntregasTareaModal } from "../../modals/entregas-tarea-modal";
import { ResolverTareaModal } from "../../modals/resolver-tarea-modal";
import { TareaModal } from "../../modals/tarea-modal";

export interface TareasModalesProps {
  cursoSeccionId: string;
  periodoId?: string;
  unidades: Unidad[];
  soloLectura: boolean;
  estudianteId?: string;
  modalTarea: { abierto: boolean; tarea?: Tarea | null };
  onModalTareaChange: (estado: { abierto: boolean; tarea?: Tarea | null }) => void;
  modalEntregas: { abierto: boolean; tarea: Tarea | null };
  onModalEntregasChange: (estado: { abierto: boolean; tarea: Tarea | null }) => void;
  modalResolverAbierto: boolean;
  tareaIdModalResolver: string | null;
  onCerrarModalResolver: (abierto: boolean) => void;
  tareaACerrar: { tarea: Tarea; asignarCero: boolean } | null;
  onTareaACerrarChange: (valor: { tarea: Tarea; asignarCero: boolean } | null) => void;
  onConfirmarCerrar: (tareaId: string, asignarCero: boolean) => void;
  tareaAEliminar: Tarea | null;
  onTareaAEliminarChange: (tarea: Tarea | null) => void;
  onConfirmarEliminar: (tareaId: string) => void;
  recursoActividad: RecursoActividadTarget | null;
  onRecursoActividadChange: (recurso: RecursoActividadTarget | null) => void;
}

export function TareasModales({
  cursoSeccionId,
  periodoId,
  unidades,
  soloLectura,
  estudianteId,
  modalTarea,
  onModalTareaChange,
  modalEntregas,
  onModalEntregasChange,
  modalResolverAbierto,
  tareaIdModalResolver,
  onCerrarModalResolver,
  tareaACerrar,
  onTareaACerrarChange,
  onConfirmarCerrar,
  tareaAEliminar,
  onTareaAEliminarChange,
  onConfirmarEliminar,
  recursoActividad,
  onRecursoActividadChange,
}: TareasModalesProps) {
  return (
    <>
      {modalTarea.abierto && (
        <TareaModal
          abierto={modalTarea.abierto}
          onOpenChange={(abierto) => onModalTareaChange({ abierto, tarea: modalTarea.tarea })}
          cursoSeccionId={cursoSeccionId}
          tarea={modalTarea.tarea}
          unidades={unidades}
          unidadIdDefecto={unidades[0]?.id}
          periodoIdDefecto={periodoId}
        />
      )}

      {modalEntregas.abierto && modalEntregas.tarea && (
        <EntregasTareaModal
          abierto={modalEntregas.abierto}
          onOpenChange={(abierto) => onModalEntregasChange({ abierto, tarea: modalEntregas.tarea })}
          tarea={modalEntregas.tarea}
        />
      )}

      {modalResolverAbierto && tareaIdModalResolver && (
        <ResolverTareaModal
          abierto={modalResolverAbierto}
          onOpenChange={onCerrarModalResolver}
          tareaId={tareaIdModalResolver}
          soloLectura={soloLectura}
          estudianteId={estudianteId}
        />
      )}

      <ConfirmDialog
        open={Boolean(tareaACerrar)}
        onOpenChange={(abierto) => !abierto && onTareaACerrarChange(null)}
        title="Cerrar actividad evaluativa"
        description={
          tareaACerrar
            ? `¿Deseas cerrar "${tareaACerrar.tarea.titulo}"? Ya no se recibirán nuevas entregas.`
            : ""
        }
        confirmText="Cerrar actividad"
        onConfirm={() => {
          if (tareaACerrar) {
            onConfirmarCerrar(tareaACerrar.tarea.id, tareaACerrar.asignarCero);
            onTareaACerrarChange(null);
          }
        }}
      >
        {tareaACerrar && (
          <label className="mt-2 flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-xs">
            <input
              type="checkbox"
              checked={tareaACerrar.asignarCero}
              onChange={(e) =>
                onTareaACerrarChange({
                  ...tareaACerrar,
                  asignarCero: e.target.checked,
                })
              }
              className="accent-primary"
            />
            <span>
              Asignar nota <strong>00</strong> automáticamente a los estudiantes que no registraron
              entrega.
            </span>
          </label>
        )}
      </ConfirmDialog>

      <ConfirmDialog
        open={Boolean(tareaAEliminar)}
        onOpenChange={(abierto) => !abierto && onTareaAEliminarChange(null)}
        title="Eliminar tarea o evaluación"
        description={`¿Estás seguro de que deseas eliminar "${tareaAEliminar?.titulo}"? Esta acción borrará todas las preguntas y entregas asociadas.`}
        confirmText="Eliminar permanentemente"
        variant="danger"
        onConfirm={() => {
          if (tareaAEliminar) {
            onConfirmarEliminar(tareaAEliminar.id);
            onTareaAEliminarChange(null);
          }
        }}
      />

      <ActividadRecursoModal
        open={Boolean(recursoActividad)}
        onOpenChange={(abierto) => !abierto && onRecursoActividadChange(null)}
        recurso={recursoActividad}
      />
    </>
  );
}

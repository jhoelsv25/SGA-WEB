"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  ArrowTurnBackwardIcon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Download01Icon,
  File01Icon,
  Link01Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/common/status-badge";
import { SelectOption, type SelectOptionItem } from "@/components/common/select";
import { toast } from "@/lib/toast";
import { useCalificarEntrega } from "../../hooks";
import { urlDeArchivo } from "../../api";
import { ETIQUETA_ESTADO_ENTREGA } from "../../consts";
import { VisorArchivoModal } from "../modals/visor-archivo-modal";
import { RevisionEvaluacionDocente } from "./revision-evaluacion-docente";
import type { Entrega, Tarea } from "../../types";

const OPCIONES_NOTA: SelectOptionItem<string>[] = Array.from({ length: 21 }, (_, i) => ({
  value: String(i),
  label:
    i === 20 ? "20 — Excelente" : i >= 15 ? `${i} — Aprobado` : i > 0 ? `${i}` : "0 — Sin nota",
}));

export interface CalificarEntregaFormProps {
  entrega: Entrega;
  tarea: Tarea;
  onCancel: () => void;
  onSuccess?: () => void;
  onSiguiente?: () => void;
}

export function CalificarEntregaForm({
  entrega,
  tarea,
  onCancel,
  onSuccess,
  onSiguiente,
}: CalificarEntregaFormProps) {
  const calificar = useCalificarEntrega();
  const [visorAbierto, setVisorAbierto] = React.useState(false);

  const [nota, setNota] = React.useState<string>(
    entrega.nota !== null ? String(Math.round(entrega.nota)) : "",
  );
  const [retroalimentacion, setRetroalimentacion] = React.useState(entrega.retroalimentacion || "");
  const [calificacionesPreguntas, setCalificacionesPreguntas] = React.useState<
    Record<string, { puntajeObtenido: number; comentario?: string }>
  >(() => {
    const abiertasInit: Record<string, { puntajeObtenido: number; comentario?: string }> = {};
    if (tarea.preguntas) {
      for (const p of tarea.preguntas) {
        if (p.tipo === "respuesta_corta" && p.id) {
          const resp = entrega.respuestas?.[p.id] as
            { puntajeObtenido?: number; comentario?: string } | undefined;
          abiertasInit[p.id] = {
            puntajeObtenido: resp?.puntajeObtenido ?? 0,
            comentario: resp?.comentario ?? "",
          };
        }
      }
    }
    return abiertasInit;
  });

  const tienePreguntasAbiertas =
    tarea.preguntas?.some((p) => p.tipo === "respuesta_corta") ?? false;

  const handleGuardarCalificacion = async () => {
    if (tienePreguntasAbiertas) {
      // Califica mediante puntajes de preguntas
      try {
        await calificar.mutateAsync({
          entregaId: entrega.id,
          calificacionesPreguntas,
          retroalimentacion: retroalimentacion.trim() || undefined,
        });
        onSuccess?.();
      } catch {
        // Error manejado en hook
      }
      return;
    }

    if (nota === "" || nota === null || nota === undefined) {
      toast.error("Seleccione una calificación entre 0 y 20.");
      return;
    }

    const notaNum = Number(nota);
    if (!Number.isInteger(notaNum) || notaNum < 0 || notaNum > 20) {
      toast.error("La nota debe ser un número entero entre 0 y 20.");
      return;
    }

    try {
      await calificar.mutateAsync({
        entregaId: entrega.id,
        nota: notaNum,
        retroalimentacion: retroalimentacion.trim() || undefined,
      });
      onSuccess?.();
    } catch {
      // Error manejado en hook
    }
  };

  const handleDevolverEntrega = async () => {
    if (!retroalimentacion.trim()) {
      toast.error("Indique la retroalimentación para devolver la entrega.");
      return;
    }

    try {
      await calificar.mutateAsync({
        entregaId: entrega.id,
        devolver: true,
        retroalimentacion: retroalimentacion.trim(),
      });
      onSuccess?.();
    } catch {
      // Error manejado en hook
    }
  };

  return (
    <div className="space-y-4 py-2">
      {/* Badges de Estado */}
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge tone="neutral">Intento #{entrega.intento}</StatusBadge>
        {entrega.esTardia && <StatusBadge tone="warning">Tardía</StatusBadge>}
        <StatusBadge tone={entrega.estado === "calificada" ? "success" : "neutral"}>
          {ETIQUETA_ESTADO_ENTREGA[entrega.estado] ?? entrega.estado}
        </StatusBadge>
        {entrega.nota !== null && entrega.nota !== undefined && (
          <StatusBadge tone="brand">Nota: {Number(entrega.nota).toFixed(1)} / 20</StatusBadge>
        )}
      </div>

      {/* Contenido entregado (solo cuando hay archivo, enlace o texto) */}
      {(entrega.archivoUrl || entrega.enlaceUrl || entrega.texto) && (
        <div className="bg-muted/30 space-y-3 rounded-xl border p-4">
          <h4 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            Contenido de la entrega
          </h4>

          {entrega.archivoUrl && (
            <div className="bg-background flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm">
              <div className="flex min-w-0 items-center gap-2">
                <HugeiconsIcon icon={File01Icon} size={18} className="text-primary shrink-0" />
                <span className="truncate font-medium">
                  {entrega.archivoNombre || "Archivo adjunto"}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 gap-1.5 text-xs"
                  onClick={() => setVisorAbierto(true)}
                >
                  <HugeiconsIcon icon={ViewIcon} size={14} />
                  Ver archivo
                </Button>
                <Button asChild size="sm" variant="ghost" className="h-8 px-2 text-xs">
                  <a
                    href={urlDeArchivo(entrega.archivoUrl)}
                    download={entrega.archivoNombre || "archivo-entregado"}
                    title="Descargar archivo"
                  >
                    <HugeiconsIcon icon={Download01Icon} size={14} />
                  </a>
                </Button>
              </div>
            </div>
          )}

          {entrega.enlaceUrl && (
            <div className="bg-background flex items-center justify-between rounded-lg border p-3 text-sm">
              <div className="flex items-center gap-2 truncate">
                <HugeiconsIcon icon={Link01Icon} size={18} className="text-primary shrink-0" />
                <span className="truncate text-xs font-medium">{entrega.enlaceUrl}</span>
              </div>
              <Button asChild size="sm" variant="outline" className="h-8 gap-1 text-xs">
                <Link
                  href={urlDeArchivo(entrega.enlaceUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Abrir enlace
                </Link>
              </Button>
            </div>
          )}

          {entrega.texto && (
            <div className="bg-background rounded-lg border p-3 text-xs whitespace-pre-line">
              <p className="text-muted-foreground mb-1 text-[11px] font-semibold">
                Texto ingresado:
              </p>
              {entrega.texto}
            </div>
          )}
        </div>
      )}

      {/* Revisión completa de preguntas (cuestionarios y exámenes) */}
      {tarea.preguntas && tarea.preguntas.length > 0 && (
        <RevisionEvaluacionDocente
          preguntas={tarea.preguntas}
          entrega={entrega}
          calificacionesPreguntas={calificacionesPreguntas}
          onCambiarPuntajeAbierta={(pregId, puntajeObtenido) =>
            setCalificacionesPreguntas((prev) => ({
              ...prev,
              [pregId]: {
                ...prev[pregId],
                puntajeObtenido,
              },
            }))
          }
        />
      )}

      {/* Calificación directa si no hay preguntas abiertas */}
      {!tienePreguntasAbiertas && (
        <div>
          <Label>Calificación vigesimal (0 a 20) *</Label>
          <SelectOption<string>
            options={OPCIONES_NOTA}
            value={nota}
            onSelect={(val) => setNota(val)}
            placeholder="Seleccione una nota..."
            className="mt-1"
          />
        </div>
      )}

      {/* Retroalimentación */}
      <div>
        <Label htmlFor="input-retroalimentacion">Retroalimentación o comentarios</Label>
        <Textarea
          id="input-retroalimentacion"
          value={retroalimentacion}
          onChange={(e) => setRetroalimentacion(e.target.value)}
          placeholder="Indique felicitaciones o puntos de mejora (ej. 'Corrige el ejercicio 7')..."
          rows={3}
          className="mt-1 resize-y"
        />
      </div>

      {/* Footer de Acciones */}
      <div className="flex flex-col-reverse justify-between gap-2 border-t pt-4 sm:flex-row">
        <Button
          type="button"
          variant="ghost"
          id="btn-devolver-entrega"
          onClick={handleDevolverEntrega}
          disabled={calificar.isPending}
          className="gap-1.5 text-amber-600 hover:bg-amber-50 hover:text-amber-700 dark:hover:bg-amber-950/30"
        >
          <HugeiconsIcon icon={ArrowTurnBackwardIcon} size={16} />
          Devolver para corrección
        </Button>

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="gap-2" onClick={onCancel}>
            <HugeiconsIcon icon={Cancel01Icon} size={16} />
            <span>Cancelar</span>
          </Button>
          <Button
            type="button"
            id="btn-guardar-calificacion"
            onClick={handleGuardarCalificacion}
            disabled={calificar.isPending}
            className="gap-1.5"
          >
            <HugeiconsIcon icon={CheckmarkCircle02Icon} size={16} />
            {calificar.isPending ? "Guardando..." : "Guardar calificación"}
          </Button>
          {onSiguiente && (
            <Button
              type="button"
              id="btn-guardar-siguiente"
              onClick={async () => {
                await handleGuardarCalificacion();
                onSiguiente();
              }}
              disabled={calificar.isPending}
              className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5"
            >
              <span>Guardar y siguiente</span>
              <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
            </Button>
          )}
        </div>
      </div>

      <VisorArchivoModal
        open={visorAbierto}
        onOpenChange={setVisorAbierto}
        archivoUrl={entrega.archivoUrl}
        archivoNombre={entrega.archivoNombre}
        subtitulo={
          entrega.estudianteNombre
            ? `Entrega de ${entrega.estudianteNombre} · ${tarea.titulo}`
            : tarea.titulo
        }
      />
    </div>
  );
}

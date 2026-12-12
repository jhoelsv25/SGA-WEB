"use client";

import * as React from "react";
import Link from "next/link";
import { Clock01Icon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/modal";
import { StatusBadge } from "@/components/common/status-badge";
import {
  useComentarPlanificacion,
  usePlanificacionSupervision,
} from "@/features/planificacion-sesiones/hooks";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { tieneDocumento } from "@/features/planificacion-sesiones/utils";
import { formatDate } from "@/lib/formatters/date";
import { HistorialComentariosSesion } from "./comentarios-sesion";
import { EnlacesJustificacion } from "./enlaces-justificacion";
import { EstadoSesionBadge, HorasFirmadas } from "./estado-sesion";
import type { Sesion } from "../types";

const hhmm = (hora: string) => hora.slice(0, 5);

function Dato({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
        {titulo}
      </p>
      <div className="mt-0.5 text-sm">{children}</div>
    </div>
  );
}

/** Planificación de la sesión: tema completo y el hilo de comentarios con el docente. */
function PlanificacionDeSesion({ id }: { id: string }) {
  const { data, isLoading } = usePlanificacionSupervision(id);
  const comentar = useComentarPlanificacion(id);
  const [texto, setTexto] = React.useState("");
  if (isLoading) return <p className="text-muted-foreground text-sm">Cargando planificación…</p>;
  if (!data) return <p className="text-muted-foreground text-sm">No se pudo cargar.</p>;
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{data.titulo}</p>
      {data.detalle && (
        <p className="text-muted-foreground text-sm whitespace-pre-wrap">{data.detalle}</p>
      )}
      {data.comentarios.length === 0 ? (
        <p className="text-muted-foreground text-xs">Sin comentarios todavía.</p>
      ) : (
        <ul className="space-y-1.5">
          {data.comentarios.map((c) => (
            <li key={c.id} className="bg-muted/50 rounded-xl p-2 text-xs">
              <span className="font-semibold">{c.autor}:</span> {c.texto}
            </li>
          ))}
        </ul>
      )}
      <div className="flex items-end gap-2">
        <Textarea
          rows={2}
          value={texto}
          maxLength={2000}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Comentario para el docente…"
          aria-label="Comentario para el docente"
        />
        <Button
          type="button"
          variant="outline"
          disabled={!texto.trim() || comentar.isPending}
          onClick={() => comentar.mutate(texto.trim(), { onSuccess: () => setTexto("") })}
        >
          Comentar
        </Button>
      </div>
      {tieneDocumento(data) && (
        <Link
          href={`/admin/sesiones-hoy/planificacion/${id}`}
          className="text-primary text-xs font-medium underline-offset-2 hover:underline"
        >
          Ver documento de la sesión
        </Link>
      )}
    </div>
  );
}

/**
 * Ficha de una sesión al hacer clic en su tarjeta: estado y firmas, tema, justificación, planificación con sus
 * comentarios y las otras clases del mismo docente que se están viendo. Las acciones llegan de la pantalla.
 */
export function ModalDetalleSesion({
  sesion,
  otras = [],
  onClose,
  acciones,
}: {
  sesion: Sesion | null;
  /** Sesiones cargadas en la pantalla; de ahí sale el historial del docente. */
  otras?: readonly Sesion[];
  onClose: () => void;
  acciones?: React.ReactNode;
}) {
  const historial = sesion
    ? otras
        .filter((s) => s.docenteId === sesion.docenteId && s.id !== sesion.id)
        .sort((a, b) => `${b.fecha}${b.horaInicio}`.localeCompare(`${a.fecha}${a.horaInicio}`))
        .slice(0, 8)
    : [];
  const j = sesion?.justificacion;
  return (
    <Modal
      open={Boolean(sesion)}
      onOpenChange={(abierto) => !abierto && onClose()}
      icon={Clock01Icon}
      size="2xl"
      title={sesion ? `${sesion.cursoNombre} · ${sesion.seccionNombre}` : ""}
      description={
        sesion
          ? `${formatDate(sesion.fecha)} · ${hhmm(sesion.horaInicio)}–${hhmm(sesion.horaFin)}`
          : undefined
      }
      footer={
        acciones ? <div className="flex flex-wrap justify-end gap-2">{acciones}</div> : undefined
      }
    >
      {sesion && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Dato titulo="Docente">
              <p className="font-medium">{sesion.docenteNombre}</p>
              {sesion.docenteTitularNombre && (
                <p className="text-muted-foreground text-xs">
                  Reemplaza a {sesion.docenteTitularNombre}
                </p>
              )}
            </Dato>
            <Dato titulo="Estado">
              <EstadoSesionBadge sesion={sesion} />
            </Dato>
            <Dato titulo="Firmas">
              <HorasFirmadas sesion={sesion} />
              {sesion.minutosRetraso > 0 && (
                <p className="text-warning-text text-xs">
                  Ingresó {sesion.minutosRetraso} min tarde
                </p>
              )}
            </Dato>
            <Dato titulo="Tema">
              {sesion.tema ?? <span className="text-muted-foreground">Sin tema registrado</span>}
            </Dato>
          </div>

          {sesion.observaciones && <Dato titulo="Observaciones">{sesion.observaciones}</Dato>}

          {j && (
            <Dato titulo="Justificación">
              <div className="bg-muted/50 space-y-1 rounded-xl p-3">
                <StatusBadge
                  tone={
                    j.estado === "rechazada"
                      ? "danger"
                      : j.estado === "aprobada"
                        ? "success"
                        : "info"
                  }
                  size="sm"
                >
                  {j.estado === "solicitada"
                    ? "Por revisar"
                    : j.estado === "aprobada"
                      ? "Aprobada"
                      : "Rechazada"}
                </StatusBadge>
                <p>{j.motivo}</p>
                {j.comentario && (
                  <p className="text-muted-foreground text-xs">Respuesta: {j.comentario}</p>
                )}
                <EnlacesJustificacion documentoUrl={j.documentoUrl} archivoUrl={j.archivoUrl} />
              </div>
            </Dato>
          )}

          <Dato titulo="Planificación de la sesión">
            {sesion.planificacion ? (
              <PlanificacionDeSesion id={sesion.planificacion.id} />
            ) : (
              <span className="text-muted-foreground">El docente no planificó esta sesión.</span>
            )}
          </Dato>

          <Dato titulo="Comentarios de la sesión">
            <HistorialComentariosSesion sesionId={sesion.id} />
          </Dato>

          <Dato titulo="Otras clases del docente en este periodo">
            {historial.length === 0 ? (
              <span className="text-muted-foreground text-xs">No hay otras clases cargadas.</span>
            ) : (
              <ul className="divide-border/60 divide-y text-xs">
                {historial.map((h) => (
                  <li
                    key={h.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-1.5"
                  >
                    <span>
                      {formatDate(h.fecha)} · {hhmm(h.horaInicio)}–{hhmm(h.horaFin)} ·{" "}
                      {h.cursoNombre} {h.seccionNombre}
                    </span>
                    <EstadoSesionBadge sesion={h} />
                  </li>
                ))}
              </ul>
            )}
          </Dato>
        </div>
      )}
    </Modal>
  );
}

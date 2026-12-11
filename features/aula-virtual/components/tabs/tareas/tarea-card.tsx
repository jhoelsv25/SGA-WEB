"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon, Clock01Icon } from "@hugeicons/core-free-icons";
import { StatusBadge } from "@/components/common/status-badge";
import { formatDate } from "@/lib/formatters/date";
import { ETIQUETA_ESTADO_ENTREGA, ETIQUETA_ESTADO_TAREA } from "../../../consts";
import { obtenerConfigTipoTarea } from "./tarea-tipo.config";
import { TareaCardAcciones, type TareaCardAccionesProps } from "./tarea-card-acciones";

export interface TareaCardProps extends TareaCardAccionesProps {
  ahoraMs: number;
}

export function TareaCard({
  tarea,
  ahoraMs,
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
}: TareaCardProps) {
  const esVencida = new Date(tarea.fechaLimite).getTime() < ahoraMs;
  const miEntrega = tarea.miEntrega;
  const config = obtenerConfigTipoTarea(tarea.tipo);

  return (
    <div className="group border-border/80 bg-card hover:border-border flex flex-col justify-between gap-4 rounded-2xl border p-4 transition-all hover:shadow-2xs sm:flex-row sm:items-center">
      {/* Información principal con icono de tipo */}
      <div className="flex min-w-0 items-start gap-3.5">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${config.color}`}
        >
          <HugeiconsIcon icon={config.icon} size={20} />
        </div>

        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-foreground text-sm font-bold tracking-tight">{tarea.titulo}</span>
            <StatusBadge tone={config.tone}>{config.label}</StatusBadge>

            {puedeAdministrar ? (
              <StatusBadge
                tone={
                  tarea.estado === "publicada"
                    ? "success"
                    : tarea.estado === "borrador"
                      ? "neutral"
                      : "danger"
                }
              >
                {ETIQUETA_ESTADO_TAREA[tarea.estado] ?? tarea.estado}
              </StatusBadge>
            ) : miEntrega ? (
              <StatusBadge
                tone={
                  miEntrega.estado === "calificada"
                    ? "success"
                    : miEntrega.estado === "devuelta"
                      ? "warning"
                      : "brand"
                }
              >
                {miEntrega.estado === "calificada"
                  ? `Calificada (${miEntrega.nota ?? 0}/20)`
                  : miEntrega.estado === "devuelta"
                    ? "Devuelta para corrección"
                    : miEntrega.estado === "entregada"
                      ? "Entregada"
                      : ETIQUETA_ESTADO_ENTREGA[miEntrega.estado]}
              </StatusBadge>
            ) : esVencida ? (
              <StatusBadge tone="danger">Vencida</StatusBadge>
            ) : (
              <StatusBadge tone="warning">Pendiente</StatusBadge>
            )}

            {tarea.permiteEntregaTardia && (
              <span className="bg-muted text-muted-foreground rounded-md px-1.5 py-0.5 text-[10px] font-medium">
                Entrega tardía permitida
              </span>
            )}
          </div>

          {tarea.instrucciones && (
            <p className="text-muted-foreground line-clamp-2 text-xs">{tarea.instrucciones}</p>
          )}

          {tarea.adjuntos && tarea.adjuntos.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="border-primary/20 bg-primary/5 text-primary inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold">
                {tarea.adjuntos.length}{" "}
                {tarea.adjuntos.length === 1 ? "archivo adjunto" : "archivos adjuntos"}
              </span>
            </div>
          )}

          <div className="text-muted-foreground flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px]">
            <span className="flex items-center gap-1 font-medium">
              <HugeiconsIcon icon={Calendar03Icon} size={12} className="text-muted-foreground/70" />
              <span>Límite: {formatDate(tarea.fechaLimite)}</span>
            </span>

            {tarea.limiteTiempoMinutos && (
              <span className="flex items-center gap-1">
                <HugeiconsIcon icon={Clock01Icon} size={12} className="text-muted-foreground/70" />
                <span>{tarea.limiteTiempoMinutos} min</span>
              </span>
            )}

            <span>· Escala: 0 a {tarea.puntajeMaximo}</span>

            {tarea.tipo === "cuestionario" || tarea.tipo === "examen" ? (
              <span>
                · Intentos máx: {tarea.intentosMaximos}
                {typeof tarea.intentosRestantes === "number" &&
                  ` (${tarea.intentosRestantes} restantes)`}
              </span>
            ) : (
              <span>· 1 intento</span>
            )}
          </div>
        </div>
      </div>

      {/* Acciones por rol */}
      <TareaCardAcciones
        tarea={tarea}
        puedeAdministrar={puedeAdministrar}
        soloLectura={soloLectura}
        publicando={publicando}
        cerrando={cerrando}
        onVerEntregas={onVerEntregas}
        onVerActividad={onVerActividad}
        onPublicar={onPublicar}
        onSolicitarCerrar={onSolicitarCerrar}
        onEditar={onEditar}
        onSolicitarEliminar={onSolicitarEliminar}
        onAbrirEstudiante={onAbrirEstudiante}
      />
    </div>
  );
}

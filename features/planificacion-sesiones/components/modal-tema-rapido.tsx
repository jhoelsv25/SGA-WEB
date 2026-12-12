"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { File02Icon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getPlanificacion } from "../api";
import { ESTADOS_PLANIFICACION, MENU_PLANIFICACION_SESIONES } from "../consts";
import {
  useComentarMiPlanificacion,
  useGuardarPlanificacion,
  useMarcarLista,
  usePlanificacion,
} from "../hooks";
import type { BloqueSemana, ComentarioPlanificacion } from "../types";
import { DIAS, aPayload, limpiarPayload, recortarHora, sesionTerminada } from "../utils";

/** Enlace al editor completo (el documento de la sesión) del bloque. */
export function hrefEditorSesion(b: BloqueSemana): string {
  return b.planificacionId
    ? `${MENU_PLANIFICACION_SESIONES}/editor?id=${b.planificacionId}`
    : `${MENU_PLANIFICACION_SESIONES}/editor?horarioId=${b.bloque.horarioId}&fecha=${b.fecha}`;
}

const fechaHora = (iso: string) =>
  new Date(iso.replace(" ", "T")).toLocaleString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

/**
 * Ficha de una sesión del horario del docente. Basta el tema para planificarla (queda publicada);
 * el documento completo es opcional («Completar sesión»). Abajo, el hilo de comentarios entre el
 * docente y Dirección, como historial.
 */
export function ModalTemaRapido({
  bloque,
  onOpenChange,
}: {
  bloque: BloqueSemana;
  onOpenChange: (abierto: boolean) => void;
}) {
  const [tema, setTema] = React.useState(bloque.titulo ?? "");
  const [cargando, setCargando] = React.useState(false);
  const guardar = useGuardarPlanificacion(true);
  const publicar = useMarcarLista();
  const terminada = sesionTerminada(bloque.fecha, bloque.bloque.horaFin);
  const ocupado = cargando || guardar.isPending || publicar.isPending;
  const sinCambios = tema.trim() === (bloque.titulo ?? "").trim();
  const estado = ESTADOS_PLANIFICACION[bloque.estado];

  const enviar = async () => {
    const titulo = tema.trim();
    if (!titulo) return;
    setCargando(true);
    try {
      // Si ya tenía planificación se conserva todo lo demás y solo cambia el tema.
      const base = bloque.planificacionId
        ? aPayload(await getPlanificacion(bloque.planificacionId))
        : { horarioId: bloque.bloque.horarioId, fecha: bloque.fecha, titulo };
      const r = await guardar.mutateAsync(limpiarPayload({ ...base, titulo }));
      // Con el tema basta: la que estaba en borrador queda publicada.
      if (r.planificacion.estado === "borrador") await publicar.mutateAsync(r.planificacion.id);
      onOpenChange(false);
    } catch {
      // El aviso de error ya lo muestra cada acción.
    } finally {
      setCargando(false);
    }
  };

  return (
    <Modal
      open
      onOpenChange={onOpenChange}
      size="lg"
      title={`${bloque.bloque.cursoNombre} · ${bloque.bloque.gradoNombre.replace(" de secundaria", "")} ${bloque.bloque.seccionNombre}`}
      description={`${DIAS[bloque.bloque.diaSemana]} ${bloque.fecha.slice(8, 10)}/${bloque.fecha.slice(5, 7)} · ${recortarHora(bloque.bloque.horaInicio)} a ${recortarHora(bloque.bloque.horaFin)}`}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <Button asChild variant="outline" className="gap-1.5">
            <Link href={hrefEditorSesion(bloque)}>
              <HugeiconsIcon icon={File02Icon} className="size-4" />
              {terminada ? "Ver documento" : "Completar sesión (documento)"}
            </Link>
          </Button>
          {!terminada && (
            <Button
              type="submit"
              form="form-tema-rapido"
              disabled={ocupado || !tema.trim() || (sinCambios && bloque.estado !== "borrador")}
            >
              {ocupado && <Spinner className="mr-1.5 size-4" />}
              Guardar tema
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-5">
        <form
          id="form-tema-rapido"
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            void enviar();
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="tema-rapido" className="text-sm font-semibold">
              Tema de la sesión
            </label>
            {bloque.planificacionId && (
              <StatusBadge tone={estado.tono} size="sm">
                {estado.etiqueta}
              </StatusBadge>
            )}
          </div>
          <Textarea
            id="tema-rapido"
            autoFocus
            rows={3}
            value={tema}
            maxLength={250}
            disabled={terminada}
            onChange={(e) => setTema(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void enviar();
              }
            }}
            placeholder="Ej.: La Independencia del Perú"
          />
          <p className="text-muted-foreground text-xs">
            {terminada
              ? "La sesión ya terminó: el tema ya no se puede cambiar."
              : "Con el tema basta: al guardar queda planificada. El documento completo es opcional."}
          </p>
        </form>

        {bloque.planificacionId ? (
          <HiloComentarios planificacionId={bloque.planificacionId} />
        ) : (
          <p className="text-muted-foreground border-t pt-4 text-xs">
            Cuando guarde el tema, aquí verá los comentarios de Dirección y podrá responderlos.
          </p>
        )}
      </div>
    </Modal>
  );
}

/** Hilo de comentarios de la planificación: Dirección y el docente, en orden, como historial. */
function HiloComentarios({ planificacionId }: { planificacionId: string }) {
  const { data, isLoading } = usePlanificacion(planificacionId);
  const comentar = useComentarMiPlanificacion(planificacionId);
  const [texto, setTexto] = React.useState("");
  const comentarios: ComentarioPlanificacion[] = data?.comentarios ?? [];

  const enviar = () => {
    if (!texto.trim()) return;
    comentar.mutate(texto.trim(), { onSuccess: () => setTexto("") });
  };

  return (
    <section className="space-y-3 border-t pt-4">
      <h3 className="text-sm font-semibold">Comentarios de la sesión</h3>
      {isLoading && <Spinner className="mx-auto size-5" />}
      {!isLoading && comentarios.length === 0 && (
        <p className="text-muted-foreground text-xs">Todavía no hay comentarios.</p>
      )}
      <ul className="max-h-64 space-y-2 overflow-y-auto">
        {comentarios.map((c) => (
          <li key={c.id} className="bg-muted/40 rounded-xl px-3 py-2 text-sm">
            <div className="text-muted-foreground flex justify-between gap-2 text-[11px]">
              <span className="text-foreground font-semibold">{c.autor}</span>
              <span>{fechaHora(c.creadoEn)}</span>
            </div>
            <p className="mt-1 break-words whitespace-pre-wrap">{c.texto}</p>
          </li>
        ))}
      </ul>
      <div className="flex items-end gap-2">
        <Textarea
          rows={2}
          value={texto}
          maxLength={2000}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escriba un comentario…"
          aria-label="Nuevo comentario"
        />
        <Button
          type="button"
          variant="outline"
          disabled={!texto.trim() || comentar.isPending}
          onClick={enviar}
        >
          {comentar.isPending && <Spinner className="mr-1.5 size-4" />}
          Comentar
        </Button>
      </div>
    </section>
  );
}

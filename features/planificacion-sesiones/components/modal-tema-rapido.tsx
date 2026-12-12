"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { File02Icon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getPlanificacion } from "../api";
import { MENU_PLANIFICACION_SESIONES } from "../consts";
import { useGuardarPlanificacion } from "../hooks";
import type { BloqueSemana } from "../types";
import { DIAS, aPayload, limpiarPayload, recortarHora, sesionTerminada } from "../utils";

/** Enlace al editor completo (el documento de la sesión) del bloque. */
export function hrefEditorSesion(b: BloqueSemana): string {
  return b.planificacionId
    ? `${MENU_PLANIFICACION_SESIONES}/editor?id=${b.planificacionId}`
    : `${MENU_PLANIFICACION_SESIONES}/editor?horarioId=${b.bloque.horarioId}&fecha=${b.fecha}`;
}

/**
 * Planificar rápido: lo único que se pide es el tema de la sesión. El documento completo
 * (competencias, momentos, evaluación) es opcional y se abre con «Completar sesión».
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
  const guardar = useGuardarPlanificacion();
  const terminada = sesionTerminada(bloque.fecha, bloque.bloque.horaFin);
  const ocupado = cargando || guardar.isPending;
  const sinCambios = tema.trim() === (bloque.titulo ?? "").trim();

  const enviar = async () => {
    const titulo = tema.trim();
    if (!titulo) return;
    let payload = { horarioId: bloque.bloque.horarioId, fecha: bloque.fecha, titulo };
    // Si ya tenía planificación se conserva todo lo demás y solo cambia el tema.
    if (bloque.planificacionId) {
      setCargando(true);
      try {
        payload = { ...aPayload(await getPlanificacion(bloque.planificacionId)), titulo };
      } finally {
        setCargando(false);
      }
    }
    guardar.mutate(limpiarPayload(payload), { onSuccess: () => onOpenChange(false) });
  };

  return (
    <Modal
      open
      onOpenChange={onOpenChange}
      size="md"
      title={`${bloque.bloque.cursoNombre} · ${bloque.bloque.gradoNombre.replace(" de secundaria", "")} ${bloque.bloque.seccionNombre}`}
      description={`${DIAS[bloque.bloque.diaSemana]} ${bloque.fecha.slice(8, 10)}/${bloque.fecha.slice(5, 7)} · ${recortarHora(bloque.bloque.horaInicio)} a ${recortarHora(bloque.bloque.horaFin)}`}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <Button asChild variant="outline" className="gap-1.5">
            <Link href={hrefEditorSesion(bloque)}>
              <HugeiconsIcon icon={File02Icon} className="size-4" />
              {terminada ? "Ver sesión" : "Completar sesión (documento)"}
            </Link>
          </Button>
          {!terminada && (
            <Button
              type="submit"
              form="form-tema-rapido"
              disabled={ocupado || !tema.trim() || sinCambios}
            >
              {ocupado && <Spinner className="mr-1.5 size-4" />}
              Guardar tema
            </Button>
          )}
        </div>
      }
    >
      <form
        id="form-tema-rapido"
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          void enviar();
        }}
      >
        <label htmlFor="tema-rapido" className="text-sm font-semibold">
          Tema de la sesión
        </label>
        <Input
          id="tema-rapido"
          autoFocus
          value={tema}
          maxLength={250}
          disabled={terminada}
          onChange={(e) => setTema(e.target.value)}
          placeholder="Ej.: La Independencia del Perú"
          className="h-11"
        />
        <p className="text-muted-foreground text-xs">
          {terminada
            ? "La sesión ya terminó: el tema ya no se puede cambiar."
            : "Basta con el tema. Si quiere, complete después el documento de la sesión."}
        </p>
      </form>
    </Modal>
  );
}

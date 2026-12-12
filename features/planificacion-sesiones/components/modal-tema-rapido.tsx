"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { File02Icon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getPlanificacion } from "../api";
import { ESTADOS_PLANIFICACION, MENU_PLANIFICACION_SESIONES } from "../consts";
import {
  useComentarMiPlanificacion,
  useGuardarPlanificacion,
  useMarcarLista,
  usePlanificacion,
  useTemasPrevios,
} from "../hooks";
import type { BloqueSemana, ComentarioPlanificacion } from "../types";
import {
  DIAS,
  aPayload,
  limpiarPayload,
  recortarHora,
  sesionTerminada,
  tieneDocumento,
} from "../utils";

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
 * Ficha de una sesión del horario del docente. Basta el título (con un detalle opcional) para
 * planificarla, y queda publicada; el documento completo es opcional («Rellenar sesión como documento»). Abajo, el hilo de comentarios entre el
 * docente y Dirección, como historial.
 */
export function ModalTemaRapido({
  bloque,
  onOpenChange,
}: {
  bloque: BloqueSemana;
  onOpenChange: (abierto: boolean) => void;
}) {
  const { data: plan } = usePlanificacion(bloque.planificacionId ?? undefined);
  const [tema, setTema] = React.useState(bloque.titulo ?? "");
  const [detalle, setDetalle] = React.useState<string | null>(null);
  const detalleActual = detalle ?? plan?.detalle ?? "";
  const [cargando, setCargando] = React.useState(false);
  const guardar = useGuardarPlanificacion(true);
  const publicar = useMarcarLista();
  const terminada = sesionTerminada(bloque.fecha, bloque.bloque.horaFin);
  const ocupado = cargando || guardar.isPending || publicar.isPending;
  const sinCambios =
    tema.trim() === (bloque.titulo ?? "").trim() &&
    detalleActual.trim() === (plan?.detalle ?? "").trim();
  const conDocumento = plan ? tieneDocumento(plan) : false;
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
      const r = await guardar.mutateAsync(
        limpiarPayload({ ...base, titulo, detalle: detalleActual.trim() || undefined }),
      );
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
          {terminada && !conDocumento ? (
            <span />
          ) : (
            <Button asChild variant="outline" className="gap-1.5">
              <Link href={hrefEditorSesion(bloque)}>
                <HugeiconsIcon icon={File02Icon} className="size-4" />
                {conDocumento
                  ? "Ver documento de la sesión"
                  : "Rellenar sesión como documento (opcional)"}
              </Link>
            </Button>
          )}
          {!terminada && (
            <Button
              type="submit"
              form="form-tema-rapido"
              disabled={ocupado || !tema.trim() || (sinCambios && bloque.estado !== "borrador")}
            >
              {ocupado && <Spinner className="mr-1.5 size-4" />}
              Guardar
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
              Título
            </label>
            {bloque.planificacionId && (
              <StatusBadge tone={estado.tono} size="sm">
                {estado.etiqueta}
              </StatusBadge>
            )}
          </div>
          <CampoTitulo
            valor={tema}
            onCambiar={setTema}
            deshabilitado={terminada}
            onEnter={enviar}
          />
          <label htmlFor="detalle-rapido" className="block pt-1 text-sm font-semibold">
            Detalle <span className="text-muted-foreground font-normal">(opcional)</span>
          </label>
          <Textarea
            id="detalle-rapido"
            rows={2}
            value={detalleActual}
            maxLength={1000}
            disabled={terminada}
            onChange={(e) => setDetalle(e.target.value)}
            placeholder="Ej.: Lectura de fuentes y debate en grupos"
            className="text-sm"
          />
          <p className="text-muted-foreground text-xs">
            {terminada
              ? "La sesión ya terminó: el tema ya no se puede cambiar."
              : "Con el título basta: al guardar queda planificada. El documento completo es opcional."}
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

/**
 * Título con letra más gruesa y autocompletado con los temas que el docente ya usó: al escribir
 * aparecen sugerencias; ↑/↓ para elegir, Tab o Enter para aceptar, Esc para cerrar.
 */
function CampoTitulo({
  valor,
  onCambiar,
  deshabilitado,
  onEnter,
}: {
  valor: string;
  onCambiar: (v: string) => void;
  deshabilitado: boolean;
  onEnter: () => void;
}) {
  const { data: temas = [] } = useTemasPrevios();
  const [abierto, setAbierto] = React.useState(false);
  const [activo, setActivo] = React.useState(0);
  const texto = valor.trim().toLowerCase();
  const sugerencias = React.useMemo(() => {
    if (texto.length < 2) return [];
    const normal = (t: string) =>
      t
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    const buscado = normal(texto);
    return temas
      .filter((t) => normal(t).includes(buscado) && t.trim().toLowerCase() !== texto)
      .slice(0, 6);
  }, [temas, texto]);
  const mostrar = abierto && sugerencias.length > 0;

  const elegir = (t: string) => {
    onCambiar(t);
    setAbierto(false);
  };

  return (
    <div className="relative">
      <Input
        id="tema-rapido"
        autoFocus
        autoComplete="off"
        value={valor}
        maxLength={250}
        disabled={deshabilitado}
        onChange={(e) => {
          onCambiar(e.target.value);
          setAbierto(true);
          setActivo(0);
        }}
        onBlur={() => setTimeout(() => setAbierto(false), 150)}
        onKeyDown={(e) => {
          if (mostrar && e.key === "ArrowDown") {
            e.preventDefault();
            setActivo((i) => (i + 1) % sugerencias.length);
          } else if (mostrar && e.key === "ArrowUp") {
            e.preventDefault();
            setActivo((i) => (i - 1 + sugerencias.length) % sugerencias.length);
          } else if (mostrar && (e.key === "Tab" || e.key === "Enter")) {
            e.preventDefault();
            elegir(sugerencias[activo]);
          } else if (e.key === "Escape" && mostrar) {
            e.stopPropagation();
            setAbierto(false);
          } else if (e.key === "Enter") {
            e.preventDefault();
            onEnter();
          }
        }}
        placeholder="Ej.: La Independencia del Perú"
        className="h-12 text-base font-semibold"
        role="combobox"
        aria-expanded={mostrar}
        aria-controls="sugerencias-tema"
        aria-autocomplete="list"
      />
      {mostrar && (
        <ul
          id="sugerencias-tema"
          role="listbox"
          className="bg-popover absolute z-50 mt-1 w-full overflow-hidden rounded-xl border shadow-lg"
        >
          {sugerencias.map((t, i) => (
            <li
              key={t}
              role="option"
              aria-selected={i === activo}
              onMouseDown={(e) => {
                e.preventDefault();
                elegir(t);
              }}
              className={`cursor-pointer px-3 py-2 text-sm ${i === activo ? "bg-muted" : ""}`}
            >
              {t}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

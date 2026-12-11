"use client";

import * as React from "react";
import { Clock01Icon, FileEditIcon, Link01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Spinner } from "@/components/common/spinner";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  useCrearObservacionHorarioMutation,
  useObservacionesHorarioQuery,
} from "../hooks/use-horarios-query";
import type { BloqueHorario, TipoObservacionHorario } from "../types";

const TIPOS: {
  id: TipoObservacionHorario;
  label: string;
  tone: "info" | "warning" | "neutral";
}[] = [
  { id: "observacion", label: "Observación", tone: "warning" },
  { id: "nota", label: "Nota", tone: "info" },
  { id: "cambio", label: "Registro de cambio", tone: "neutral" },
];

const NOMBRES_DIA: Record<number, string> = {
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
  7: "Domingo",
};

function formatearFechaHora(iso: string): string {
  const fecha = new Date(iso.includes("T") ? iso : iso.replace(" ", "T"));
  if (Number.isNaN(fecha.getTime())) return iso;
  return fecha.toLocaleString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function etiquetaBloque(params: {
  diaSemana: number | null;
  horaInicio: string | null;
  horaFin: string | null;
  cursoNombre: string | null;
}): string | null {
  if (!params.diaSemana && !params.horaInicio && !params.cursoNombre) return null;
  const partes = [
    params.diaSemana ? (NOMBRES_DIA[params.diaSemana] ?? `Día ${params.diaSemana}`) : null,
    params.horaInicio && params.horaFin ? `${params.horaInicio}–${params.horaFin}` : null,
    params.cursoNombre,
  ].filter(Boolean);
  return partes.join(" · ");
}

export function HistoricoObservacionesHorario({
  seccionId,
  puedeComentar,
  bloqueSeleccionado,
  onLimpiarBloque,
}: {
  seccionId: string;
  puedeComentar: boolean;
  bloqueSeleccionado?: BloqueHorario | null;
  onLimpiarBloque?: () => void;
}) {
  const { data: observaciones = [], isLoading } = useObservacionesHorarioQuery(seccionId);
  const crear = useCrearObservacionHorarioMutation();
  const [tipo, setTipo] = React.useState<TipoObservacionHorario>("observacion");
  const [contenido, setContenido] = React.useState("");
  const [documentoUrl, setDocumentoUrl] = React.useState("");
  const [bloqueFiltroId, setBloqueFiltroId] = React.useState<string | null>(
    bloqueSeleccionado?.id ?? null,
  );
  const [soloEsteBloque, setSoloEsteBloque] = React.useState(Boolean(bloqueSeleccionado));

  if ((bloqueSeleccionado?.id ?? null) !== bloqueFiltroId) {
    setBloqueFiltroId(bloqueSeleccionado?.id ?? null);
    setSoloEsteBloque(Boolean(bloqueSeleccionado));
  }

  const observacionesVisibles = React.useMemo(() => {
    if (!bloqueSeleccionado || !soloEsteBloque) return observaciones;
    return observaciones.filter((o) => o.horarioId === bloqueSeleccionado.id);
  }, [observaciones, bloqueSeleccionado, soloEsteBloque]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const texto = contenido.trim();
    const url = documentoUrl.trim();
    if (!texto || crear.isPending) return;
    crear.mutate(
      {
        seccionId,
        payload: {
          horarioId: bloqueSeleccionado?.id,
          tipo,
          contenido: texto,
          ...(url ? { documentoUrl: url } : {}),
        },
      },
      {
        onSuccess: () => {
          setContenido("");
          setDocumentoUrl("");
        },
      },
    );
  };

  return (
    <section className="border-border/70 bg-card overflow-hidden rounded-2xl border shadow-2xs">
      <div className="border-border/60 bg-muted/30 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <HugeiconsIcon icon={FileEditIcon} className="text-primary size-4" />
          <div>
            <h2 className="text-foreground text-sm font-bold">
              Histórico de notas y observaciones
            </h2>
            <p className="text-muted-foreground text-xs">
              Registro de acuerdos, observaciones y motivos de cambios en este horario.
            </p>
          </div>
        </div>
        <span className="bg-muted text-muted-foreground rounded-full px-2.5 py-0.5 text-xs font-semibold">
          {observacionesVisibles.length}{" "}
          {observacionesVisibles.length === 1 ? "registro" : "registros"}
        </span>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        {bloqueSeleccionado && (
          <div className="border-primary/30 bg-primary/5 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs">
            <div className="space-y-0.5">
              <p className="text-primary font-semibold">
                Bloque seleccionado:{" "}
                {etiquetaBloque({
                  diaSemana: bloqueSeleccionado.diaSemana,
                  horaInicio: bloqueSeleccionado.horaInicio,
                  horaFin: bloqueSeleccionado.horaFin,
                  cursoNombre: bloqueSeleccionado.cursoNombre ?? "Clase",
                })}
              </p>
              <p className="text-muted-foreground text-[11px]">
                El ID del bloque, día, hora y curso se guardarán automáticamente.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSoloEsteBloque((prev) => !prev)}
                className="border-border/70 bg-background text-foreground hover:border-primary/40 cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors"
              >
                {soloEsteBloque
                  ? `Ver todo el horario (${observaciones.length})`
                  : "Solo este bloque"}
              </button>
              {onLimpiarBloque && (
                <button
                  type="button"
                  onClick={onLimpiarBloque}
                  className="text-muted-foreground hover:text-foreground cursor-pointer px-2 py-1 text-[11px] font-medium underline-offset-2 hover:underline"
                >
                  Nota general
                </button>
              )}
            </div>
          </div>
        )}

        {puedeComentar && (
          <form onSubmit={handleSubmit} className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {TIPOS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTipo(t.id)}
                  className={cn(
                    "cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all",
                    tipo === t.id
                      ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                      : "border-border/70 bg-muted/40 text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <Textarea
              value={contenido}
              onChange={(e) => setContenido(e.target.value)}
              placeholder={
                bloqueSeleccionado
                  ? `Escriba la observación para ${bloqueSeleccionado.cursoNombre ?? "este bloque"}...`
                  : "Escriba una nota, observación o motivo de modificación del horario..."
              }
              maxLength={1000}
              rows={2}
              disabled={crear.isPending}
              className="resize-none rounded-xl text-sm"
            />
            <div className="relative">
              <HugeiconsIcon
                icon={Link01Icon}
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2"
              />
              <Input
                type="url"
                value={documentoUrl}
                onChange={(e) => setDocumentoUrl(e.target.value)}
                placeholder="Enlace URL de sustento o documento (opcional, ej. https://drive.google.com/...)"
                maxLength={500}
                disabled={crear.isPending}
                className="h-9 rounded-xl pl-8.5 text-xs"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground text-[11px]">
                {contenido.length}/1000 caracteres · Se registrará su usuario, rol y fecha/hora.
              </span>
              <Button
                type="submit"
                size="sm"
                disabled={crear.isPending || !contenido.trim()}
                className="gap-1.5 rounded-xl px-4 text-xs font-semibold"
              >
                {crear.isPending && <Spinner className="size-3.5" />}
                <span>Guardar en histórico</span>
              </Button>
            </div>
          </form>
        )}

        {isLoading ? (
          <div className="text-muted-foreground flex items-center justify-center gap-2 py-6 text-xs">
            <Spinner className="size-4" />
            <span>Cargando histórico...</span>
          </div>
        ) : observacionesVisibles.length === 0 ? (
          <p className="border-border/60 text-muted-foreground rounded-xl border border-dashed py-6 text-center text-xs">
            {bloqueSeleccionado && soloEsteBloque
              ? "Aún no hay observaciones registradas para este bloque."
              : "Aún no hay notas ni observaciones registradas para este horario."}
          </p>
        ) : (
          <ul className="divide-border/60 divide-y">
            {observacionesVisibles.map((obs) => {
              const metaTipo = TIPOS.find((t) => t.id === obs.tipo) ?? TIPOS[0];
              const bloqueLabel = etiquetaBloque(obs);
              return (
                <li key={obs.id} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge tone={metaTipo.tone} size="sm">
                        {metaTipo.label}
                      </StatusBadge>
                      {bloqueLabel && (
                        <span className="border-primary/25 bg-primary/5 text-primary rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold">
                          {bloqueLabel}
                        </span>
                      )}
                      <span className="text-foreground text-xs font-semibold">
                        {obs.autorNombre}
                      </span>
                      {obs.autorRol && (
                        <span className="bg-muted text-muted-foreground rounded-md px-1.5 py-0.5 text-[11px] font-medium">
                          {obs.autorRol}
                        </span>
                      )}
                    </div>
                    <span className="text-muted-foreground inline-flex items-center gap-1 text-[11px]">
                      <HugeiconsIcon icon={Clock01Icon} className="size-3" />
                      <span>{formatearFechaHora(obs.creadoEn)}</span>
                    </span>
                  </div>
                  <p className="text-foreground/90 text-sm leading-relaxed whitespace-pre-wrap">
                    {obs.contenido}
                  </p>
                  {obs.documentoUrl && (
                    <a
                      href={obs.documentoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="border-primary/25 bg-primary/5 text-primary hover:bg-primary/10 inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors"
                    >
                      <HugeiconsIcon icon={Link01Icon} className="size-3.5 shrink-0" />
                      <span className="truncate">{obs.documentoUrl}</span>
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

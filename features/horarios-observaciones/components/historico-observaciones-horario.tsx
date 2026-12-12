"use client";

import * as React from "react";
import {
  AlertCircleIcon,
  Calendar03Icon,
  Clock01Icon,
  FileEditIcon,
  FloppyDiskIcon,
  Link01Icon,
  RefreshIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Spinner } from "@/components/common/spinner";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useCrearObservacionHorarioMutation, useObservacionesHorarioQuery } from "../hooks";
import type { BloqueObservacionContexto, TipoObservacionHorario } from "../types";

const TIPOS: {
  id: TipoObservacionHorario;
  label: string;
  tone: "info" | "warning" | "neutral";
  icon: typeof AlertCircleIcon;
}[] = [
  { id: "observacion", label: "Observación", tone: "warning", icon: AlertCircleIcon },
  { id: "nota", label: "Nota", tone: "info", icon: FileEditIcon },
  { id: "cambio", label: "Registro de cambio", tone: "neutral", icon: RefreshIcon },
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

/**
 * Postgres/Supabase devuelve `timestamp without time zone` en UTC (sin sufijo `Z`).
 * Se interpreta explícitamente como UTC y se formatea en hora local del colegio (America/Lima).
 */
function parsearFechaUtc(valor: string): Date | null {
  const normalizado = valor.includes("T") ? valor : valor.replace(" ", "T");
  const conZona = /[zZ]|[+-]\d{2}:?\d{2}$/.test(normalizado) ? normalizado : `${normalizado}Z`;
  const fecha = new Date(conZona);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

function formatearFechaHoraLima(valor: string): string {
  const fecha = parsearFechaUtc(valor);
  if (!fecha) return valor;
  return fecha.toLocaleString("es-PE", {
    timeZone: "America/Lima",
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatearFechaIsoCorta(fechaIso?: string | null): string | null {
  if (!fechaIso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(fechaIso);
  if (!match) return null;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function fechaIsoDiaDeSemanaLima(diaSemana: number, referencia: Date): string | null {
  if (diaSemana < 1 || diaSemana > 7) return null;
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(referencia);
  const y = Number(partes.find((p) => p.type === "year")?.value);
  const m = Number(partes.find((p) => p.type === "month")?.value);
  const d = Number(partes.find((p) => p.type === "day")?.value);
  if (!y || !m || !d) return null;
  const base = new Date(Date.UTC(y, m - 1, d));
  const diaIso = base.getUTCDay() === 0 ? 7 : base.getUTCDay();
  const lunes = new Date(base);
  lunes.setUTCDate(base.getUTCDate() - (diaIso - 1));
  const objetivo = new Date(lunes);
  objetivo.setUTCDate(lunes.getUTCDate() + (diaSemana - 1));
  const dd = String(objetivo.getUTCDate()).padStart(2, "0");
  const mm = String(objetivo.getUTCMonth() + 1).padStart(2, "0");
  return `${objetivo.getUTCFullYear()}-${mm}-${dd}`;
}

function inicialesDe(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "U";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
}

function etiquetaBloque(params: {
  diaSemana: number | null;
  fechaClase?: string | null;
  horaInicio: string | null;
  horaFin: string | null;
  cursoNombre: string | null;
  referenciaFecha?: Date | null;
}): string | null {
  if (!params.diaSemana && !params.horaInicio && !params.cursoNombre) return null;
  const nombreDia = params.diaSemana
    ? (NOMBRES_DIA[params.diaSemana] ?? `Día ${params.diaSemana}`)
    : null;
  const isoResuelto =
    params.fechaClase ??
    (params.diaSemana && params.referenciaFecha
      ? fechaIsoDiaDeSemanaLima(params.diaSemana, params.referenciaFecha)
      : null);
  const fechaCorta = formatearFechaIsoCorta(isoResuelto);
  const diaConFecha = nombreDia
    ? fechaCorta
      ? `${nombreDia} ${fechaCorta}`
      : nombreDia
    : fechaCorta;
  const partes = [
    diaConFecha,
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
  bloqueSeleccionado?: BloqueObservacionContexto | null;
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
    const fechaClaseEnviar =
      bloqueSeleccionado?.fechaClase ??
      (bloqueSeleccionado?.diaSemana
        ? fechaIsoDiaDeSemanaLima(bloqueSeleccionado.diaSemana, new Date())
        : null);

    crear.mutate(
      {
        seccionId,
        payload: {
          horarioId: bloqueSeleccionado?.id,
          ...(fechaClaseEnviar ? { fechaClase: fechaClaseEnviar } : {}),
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
        <div className="flex items-center gap-2.5">
          <span className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-xl">
            <HugeiconsIcon icon={FileEditIcon} className="size-4" />
          </span>
          <div>
            <h2 className="text-foreground text-sm font-bold">
              Histórico de notas y observaciones
            </h2>
            <p className="text-muted-foreground text-xs">
              Acuerdos, observaciones y sustento de cambios en este horario.
            </p>
          </div>
        </div>
        <span className="bg-muted text-foreground rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums">
          {observacionesVisibles.length}{" "}
          {observacionesVisibles.length === 1 ? "registro" : "registros"}
        </span>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        {bloqueSeleccionado && (
          <div className="border-primary/25 bg-primary/5 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs">
            <div className="flex items-start gap-2">
              <HugeiconsIcon
                icon={Calendar03Icon}
                className="text-primary mt-0.5 size-4 shrink-0"
              />
              <div className="space-y-0.5">
                <p className="text-primary font-semibold">
                  {etiquetaBloque({
                    diaSemana: bloqueSeleccionado.diaSemana,
                    fechaClase: bloqueSeleccionado.fechaClase,
                    horaInicio: bloqueSeleccionado.horaInicio,
                    horaFin: bloqueSeleccionado.horaFin,
                    cursoNombre: bloqueSeleccionado.cursoNombre ?? "Clase",
                    referenciaFecha: new Date(),
                  })}
                </p>
                <p className="text-muted-foreground text-[11px]">
                  Se vinculará automáticamente a este bloque horario.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSoloEsteBloque((prev) => !prev)}
                className="border-border/70 bg-background text-foreground hover:border-primary/40 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors"
              >
                <HugeiconsIcon icon={Clock01Icon} className="size-3" />
                <span>
                  {soloEsteBloque
                    ? `Ver todo el horario (${observaciones.length})`
                    : "Solo este bloque"}
                </span>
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
          <form
            onSubmit={handleSubmit}
            className="border-border/60 bg-muted/20 space-y-3 rounded-xl border p-3.5"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {TIPOS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTipo(t.id)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all",
                    tipo === t.id
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : "border-border/70 bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  <HugeiconsIcon icon={t.icon} className="size-3.5" />
                  <span>{t.label}</span>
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
              className="bg-background resize-none rounded-xl text-sm"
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
                className="bg-background h-9 rounded-xl pl-8.5 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <span className="text-muted-foreground text-[11px]">
                {contenido.length}/1000 caracteres · Se guardará con su usuario, rol y hora local.
              </span>
              <Button
                type="submit"
                size="sm"
                disabled={crear.isPending || !contenido.trim()}
                className="h-9 gap-1.5 rounded-xl px-4 text-xs font-semibold"
              >
                {crear.isPending ? (
                  <Spinner className="size-3.5" />
                ) : (
                  <HugeiconsIcon icon={FloppyDiskIcon} className="size-3.5" />
                )}
                <span>Guardar en histórico</span>
              </Button>
            </div>
          </form>
        )}

        {isLoading ? (
          <div className="text-muted-foreground flex items-center justify-center gap-2 py-8 text-xs">
            <Spinner className="size-4" />
            <span>Cargando histórico...</span>
          </div>
        ) : observacionesVisibles.length === 0 ? (
          <div className="border-border/60 text-muted-foreground flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed py-8 text-center text-xs">
            <HugeiconsIcon icon={FileEditIcon} className="size-5 opacity-40" />
            <p>
              {bloqueSeleccionado && soloEsteBloque
                ? "Aún no hay observaciones registradas para este bloque."
                : "Aún no hay notas ni observaciones registradas para este horario."}
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {observacionesVisibles.map((obs) => {
              const metaTipo = TIPOS.find((t) => t.id === obs.tipo) ?? TIPOS[0];
              const bloqueLabel = etiquetaBloque({
                diaSemana: obs.diaSemana,
                fechaClase: obs.fechaClase,
                horaInicio: obs.horaInicio,
                horaFin: obs.horaFin,
                cursoNombre: obs.cursoNombre,
                referenciaFecha: parsearFechaUtc(obs.creadoEn),
              });
              return (
                <li
                  key={obs.id}
                  className="border-border/60 bg-muted/15 hover:border-border space-y-2.5 rounded-xl border p-3.5 transition-colors"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold">
                        {inicialesDe(obs.autorNombre)}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-foreground text-xs font-bold">
                            {obs.autorNombre}
                          </span>
                          {obs.autorRol && (
                            <span className="bg-muted text-muted-foreground rounded-md px-1.5 py-0.5 text-[10px] font-semibold">
                              {obs.autorRol}
                            </span>
                          )}
                        </div>
                        <p className="text-muted-foreground mt-0.5 inline-flex items-center gap-1 text-[11px]">
                          <HugeiconsIcon icon={Clock01Icon} className="size-3" />
                          <span>{formatearFechaHoraLima(obs.creadoEn)}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge tone={metaTipo.tone} size="sm">
                        {metaTipo.label}
                      </StatusBadge>
                      {bloqueLabel && (
                        <span className="border-primary/25 bg-primary/5 text-primary inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold">
                          <HugeiconsIcon icon={Calendar03Icon} className="size-3 shrink-0" />
                          <span>{bloqueLabel}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-foreground/90 pl-10.5 text-sm leading-relaxed whitespace-pre-wrap">
                    {obs.contenido}
                  </p>

                  {obs.documentoUrl && (
                    <div className="pl-10.5">
                      <a
                        href={obs.documentoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="border-primary/25 bg-primary/5 text-primary hover:bg-primary/10 inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors"
                      >
                        <HugeiconsIcon icon={Link01Icon} className="size-3.5 shrink-0" />
                        <span className="truncate">{obs.documentoUrl}</span>
                      </a>
                    </div>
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

"use client";

import * as React from "react";
import { Clock01Icon, FileEditIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Spinner } from "@/components/common/spinner";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  useCrearObservacionHorarioMutation,
  useObservacionesHorarioQuery,
} from "../hooks/use-horarios-query";
import type { TipoObservacionHorario } from "../types";

const TIPOS: {
  id: TipoObservacionHorario;
  label: string;
  tone: "info" | "warning" | "neutral";
}[] = [
  { id: "observacion", label: "Observación", tone: "warning" },
  { id: "nota", label: "Nota", tone: "info" },
  { id: "cambio", label: "Registro de cambio", tone: "neutral" },
];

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

export function HistoricoObservacionesHorario({
  seccionId,
  puedeComentar,
}: {
  seccionId: string;
  puedeComentar: boolean;
}) {
  const { data: observaciones = [], isLoading } = useObservacionesHorarioQuery(seccionId);
  const crear = useCrearObservacionHorarioMutation();
  const [tipo, setTipo] = React.useState<TipoObservacionHorario>("observacion");
  const [contenido, setContenido] = React.useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const texto = contenido.trim();
    if (!texto || crear.isPending) return;
    crear.mutate(
      { seccionId, payload: { tipo, contenido: texto } },
      {
        onSuccess: () => {
          setContenido("");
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
          {observaciones.length} {observaciones.length === 1 ? "registro" : "registros"}
        </span>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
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
              placeholder="Escriba una nota, observación o motivo de modificación del horario..."
              maxLength={1000}
              rows={2}
              disabled={crear.isPending}
              className="resize-none rounded-xl text-sm"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground text-[11px]">
                {contenido.length}/1000 caracteres · Se registrará su usuario, rol y fecha.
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
        ) : observaciones.length === 0 ? (
          <p className="border-border/60 text-muted-foreground rounded-xl border border-dashed py-6 text-center text-xs">
            Aún no hay notas ni observaciones registradas para este horario.
          </p>
        ) : (
          <ul className="divide-border/60 divide-y">
            {observaciones.map((obs) => {
              const metaTipo = TIPOS.find((t) => t.id === obs.tipo) ?? TIPOS[0];
              return (
                <li key={obs.id} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge tone={metaTipo.tone} size="sm">
                        {metaTipo.label}
                      </StatusBadge>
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
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

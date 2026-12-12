"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight01Icon, Calendar03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCalendarioQuery } from "../hooks";
import type { EventoCalendario } from "../types";

function fechaHoyLimaIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function diasEntre(desdeIso: string, hastaIso: string): number {
  const a = new Date(`${desdeIso}T00:00:00Z`).getTime();
  const b = new Date(`${hastaIso}T00:00:00Z`).getTime();
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

function formatearRangoEvento(inicio: string, fin: string): string {
  const fmt = (iso: string) => {
    const [anio, mes, dia] = iso.split("-").map(Number);
    return new Intl.DateTimeFormat("es-PE", {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(anio, mes - 1, dia)));
  };
  return inicio === fin ? fmt(inicio) : `${fmt(inicio)} – ${fmt(fin)}`;
}

export function BannerCalendarioEscolar({ esDocente = false }: { esDocente?: boolean }) {
  const consulta = useCalendarioQuery();
  const hoy = fechaHoyLimaIso();

  const { eventoHoy, proximoEvento } = React.useMemo(() => {
    const sinClases = (consulta.data?.eventos ?? [])
      .filter((e) => e.suspendeClases)
      .sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio));

    const activoHoy: EventoCalendario | undefined = sinClases.find(
      (e) => e.fechaInicio <= hoy && hoy <= e.fechaFin,
    );
    const siguiente: EventoCalendario | undefined = sinClases.find((e) => {
      const diff = diasEntre(hoy, e.fechaInicio);
      return diff > 0 && diff <= 14;
    });

    return { eventoHoy: activoHoy, proximoEvento: siguiente };
  }, [consulta.data?.eventos, hoy]);

  if (!eventoHoy && !proximoEvento) return null;

  if (eventoHoy) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3.5 shadow-2xs">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300">
            <HugeiconsIcon icon={Calendar03Icon} className="size-5" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="warning" className="text-[10px]">
                Hoy no hay clases
              </Badge>
              {esDocente && eventoHoy.personalLabora ? (
                <Badge variant="outline" className="text-[10px]">
                  Personal labora
                </Badge>
              ) : null}
              <span className="text-muted-foreground text-xs">
                {formatearRangoEvento(eventoHoy.fechaInicio, eventoHoy.fechaFin)}
              </span>
            </div>
            <p className="text-foreground text-sm font-bold">{eventoHoy.titulo}</p>
            {eventoHoy.descripcion ? (
              <p className="text-muted-foreground text-xs">{eventoHoy.descripcion}</p>
            ) : null}
          </div>
        </div>
        <Button asChild size="sm" variant="outline" className="shrink-0 gap-1.5 rounded-xl">
          <Link href="/admin/calendario">
            <span>Ver calendario</span>
            <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" />
          </Link>
        </Button>
      </div>
    );
  }

  if (!proximoEvento) return null;
  const faltanDias = diasEntre(hoy, proximoEvento.fechaInicio);

  return (
    <div className="border-border/70 bg-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 shadow-2xs">
      <div className="flex min-w-0 items-center gap-3">
        <div className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-xl">
          <HugeiconsIcon icon={Calendar03Icon} className="size-4" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
              Próximo día sin clases
            </span>
            <Badge variant="secondary" className="h-4.5 px-1.5 text-[10px]">
              {faltanDias === 1 ? "Mañana" : `En ${faltanDias} días`}
            </Badge>
          </div>
          <p className="text-foreground truncate text-xs font-semibold sm:text-sm">
            {proximoEvento.titulo} ·{" "}
            <span className="text-muted-foreground font-normal">
              {formatearRangoEvento(proximoEvento.fechaInicio, proximoEvento.fechaFin)}
            </span>
          </p>
        </div>
      </div>

      <Button asChild size="sm" variant="outline" className="shrink-0 gap-1.5 rounded-xl text-xs">
        <Link href="/admin/calendario">
          <span>Calendario escolar</span>
          <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" />
        </Link>
      </Button>
    </div>
  );
}

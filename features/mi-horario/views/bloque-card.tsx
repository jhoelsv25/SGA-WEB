"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Book02Icon,
  Clock01Icon,
  Coffee01Icon,
  FileEditIcon,
  Location01Icon,
} from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import type { BloqueHorarioVista } from "../types";
import { obtenerEstilosContraste } from "../utils";

interface BloqueCardProps {
  bloque: BloqueHorarioVista;
  className?: string;
  compacto?: boolean;
  onComentar?: (bloque: BloqueHorarioVista) => void;
}

export function BloqueCard({ bloque, className, compacto = false, onComentar }: BloqueCardProps) {
  const router = useRouter();
  const esReceso = bloque.tipoBloque === "receso";

  if (esReceso) {
    return (
      <div
        role="article"
        tabIndex={0}
        aria-label={`Receso escolar de ${bloque.horaInicio} a ${bloque.horaFin}`}
        className={cn(
          "border-border/80 bg-muted/70 hover:bg-muted text-muted-foreground focus-visible:ring-ring flex flex-col justify-between rounded-xl border border-dashed transition-colors focus-visible:ring-2 focus-visible:outline-none",
          compacto ? "p-2.5 text-xs" : "p-3 text-sm",
          className,
        )}
      >
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 font-medium">
            <HugeiconsIcon icon={Coffee01Icon} className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="font-semibold">{bloque.cursoNombre}</span>
          </div>
          <span className="text-muted-foreground/80 font-mono text-[11px] font-medium">
            {bloque.duracionMinutos} min
          </span>
        </div>

        <div className="mt-2 flex items-center gap-1 text-[11px]">
          <HugeiconsIcon icon={Clock01Icon} className="size-3 shrink-0" aria-hidden="true" />
          <span className="font-mono">
            {bloque.horaInicio} – {bloque.horaFin}
          </span>
        </div>
      </div>
    );
  }

  const { colorTexto, colorSecundario, colorBorde, fondoEstilo } = obtenerEstilosContraste(
    bloque.colorHex,
  );

  const descripcionAccesible = [
    `Clase de ${bloque.cursoNombre}`,
    `de ${bloque.horaInicio} a ${bloque.horaFin}`,
    bloque.subtitulo ? bloque.subtitulo : null,
    bloque.aula ? `en aula ${bloque.aula}` : null,
    bloque.esBloqueDoble ? `${bloque.duracionMinutos} minutos` : null,
  ]
    .filter(Boolean)
    .join(", ");

  const puedeAbrirAula = Boolean(bloque.cursoSeccionId);
  const abrirAula = () => {
    if (bloque.cursoSeccionId) {
      router.push(`/admin/aula-virtual/${bloque.cursoSeccionId}`);
    }
  };

  return (
    <div
      role={puedeAbrirAula ? "link" : "article"}
      tabIndex={0}
      onClick={puedeAbrirAula ? abrirAula : undefined}
      onKeyDown={
        puedeAbrirAula
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                abrirAula();
              }
            }
          : undefined
      }
      title={puedeAbrirAula ? `Abrir aula virtual de ${bloque.cursoNombre}` : undefined}
      aria-label={descripcionAccesible}
      style={{
        ...fondoEstilo,
        color: colorTexto,
        borderColor: colorBorde,
      }}
      className={cn(
        "focus-visible:ring-ring relative flex flex-col justify-between rounded-xl border shadow-xs transition-all hover:scale-[1.01] focus-visible:ring-2 focus-visible:outline-none",
        puedeAbrirAula && "cursor-pointer hover:brightness-95",
        compacto ? "p-2.5" : "p-3.5",
        className,
      )}
    >
      <div className="space-y-1.5">
        <div className="flex items-start justify-between gap-1.5">
          <div className="flex items-center gap-1.5">
            <HugeiconsIcon
              icon={Book02Icon}
              className="size-3.5 shrink-0 opacity-80"
              aria-hidden="true"
            />
            <h4
              style={{ color: colorTexto }}
              className={cn("line-clamp-2 font-bold", compacto ? "text-xs" : "text-sm")}
            >
              {bloque.cursoNombre}
            </h4>
          </div>

          {bloque.esBloqueDoble && (
            <span
              style={{
                backgroundColor: colorBorde,
                color: colorTexto,
              }}
              className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold"
            >
              {bloque.duracionMinutos} min
            </span>
          )}
        </div>

        {bloque.subtitulo && (
          <p
            style={{ color: colorSecundario }}
            className={cn("line-clamp-1 font-medium", compacto ? "text-[11px]" : "text-xs")}
          >
            {bloque.subtitulo}
          </p>
        )}
      </div>

      <div
        style={{ color: colorSecundario }}
        className="mt-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px]"
      >
        <div className="flex items-center gap-1 font-mono">
          <HugeiconsIcon
            icon={Clock01Icon}
            className="size-3 shrink-0 opacity-80"
            aria-hidden="true"
          />
          <span>
            {bloque.horaInicio} – {bloque.horaFin}
          </span>
        </div>

        {bloque.aula && (
          <div className="flex items-center gap-1">
            <HugeiconsIcon
              icon={Location01Icon}
              className="size-3 shrink-0 opacity-80"
              aria-hidden="true"
            />
            <span className="line-clamp-1">{bloque.aula}</span>
          </div>
        )}

        {onComentar && bloque.seccionId ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onComentar(bloque);
            }}
            style={{ backgroundColor: colorBorde, color: colorTexto }}
            className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold transition-opacity hover:opacity-90"
            title="Ver o registrar nota en este bloque"
          >
            <HugeiconsIcon icon={FileEditIcon} className="size-3" aria-hidden="true" />
            <span>Notas</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}

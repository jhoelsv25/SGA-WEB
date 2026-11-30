"use client";

import * as React from "react";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import { School01Icon, VolumeHighIcon, VolumeOffIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { resolveBackendUrl } from "@/lib/api-client";
import { useValidarKioskoQuery } from "@/features/equipos/hooks";
import { identidadKiosko } from "../utils/identidad";
import type { Institucion } from "@/features/institucion/types";
import type { Equipo, ValidarEquipoResponse } from "@/features/equipos/types";

interface KioskoHeaderProps {
  institucion?: Institucion | null;
  equipo?: ValidarEquipoResponse["equipo"] | Equipo | null;
  sonidoHabilitado: boolean;
  onAlternarSonido: () => void;
}

export function KioskoHeader({
  institucion,
  equipo,
  sonidoHabilitado,
  onAlternarSonido,
}: KioskoHeaderProps) {
  const nombreInstitucion = institucion?.nombre || siteConfig.institution.name;
  const identidad = equipo ? identidadKiosko(equipo) : null;
  const computadora = useValidarKioskoQuery().data?.computadora;

  // La franja va en la misma fila que el logo y los controles para no quitar alto al teclado
  return (
    <header className="border-border/80 flex items-center gap-3 border-b pb-3 sm:gap-4">
      {institucion?.logoUrl ? (
        <div className="border-border/60 bg-muted/40 relative hidden size-16 shrink-0 items-center justify-center rounded-2xl border p-2 shadow-2xs sm:flex">
          <Image
            src={resolveBackendUrl(institucion.logoUrl)}
            alt="Insignia institucional"
            width={56}
            height={56}
            className="max-h-full max-w-full object-contain"
            unoptimized
          />
        </div>
      ) : (
        <div className="border-primary/20 bg-primary/10 text-primary hidden size-16 shrink-0 items-center justify-center rounded-2xl border shadow-2xs sm:flex">
          <HugeiconsIcon icon={School01Icon} className="size-7" aria-hidden="true" />
        </div>
      )}

      {/* Nombre y función del kiosko: cambian de color e icono según su uso */}
      {equipo && identidad ? (
        <div
          className={cn(
            "flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded-2xl px-3 py-2 text-white sm:gap-4",
            identidad.fondo,
          )}
        >
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/20">
            <HugeiconsIcon icon={identidad.icono} className="size-7" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg leading-tight font-extrabold tracking-tight sm:text-2xl">
              {equipo.nombre} · {identidad.funcion}
            </h1>
            <p className="truncate text-xs sm:text-sm">
              {[nombreInstitucion, equipo.ubicacion].filter(Boolean).join(" · ")}
            </p>
          </div>
          {computadora && (
            <p className="shrink-0 rounded-xl bg-white/20 px-3 py-1.5 text-right leading-tight select-text">
              <span className="block text-sm font-bold sm:text-base">{computadora.nombre}</span>
              <span className="block font-mono text-[11px] sm:text-xs">{computadora.codigo}</span>
            </p>
          )}
        </div>
      ) : (
        <h1 className="text-foreground min-w-0 flex-1 truncate text-base font-bold tracking-tight sm:text-lg">
          {nombreInstitucion}
        </h1>
      )}

      {/* Controles de accesibilidad, sonido y tema */}
      <div className="flex shrink-0 flex-col items-center gap-2 sm:flex-row sm:gap-3">
        {/* Botón de alternar audio */}
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-pressed={sonidoHabilitado}
          aria-label={
            sonidoHabilitado ? "Silenciar audio y voz del kiosko" : "Activar audio y voz del kiosko"
          }
          onClick={onAlternarSonido}
          className="size-11 shrink-0 rounded-full"
        >
          <HugeiconsIcon
            icon={sonidoHabilitado ? VolumeHighIcon : VolumeOffIcon}
            className="size-5"
            aria-hidden="true"
          />
        </Button>

        {/* Conmutador de modo claro y oscuro */}
        <ThemeToggle className="border-border/80 size-11 shrink-0 rounded-full border" />
      </div>
    </header>
  );
}

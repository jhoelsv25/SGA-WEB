"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { BookOpen01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { MisEstudiantesDocente } from "../../../types";

export type SeccionEstudiantesDocente = MisEstudiantesDocente["secciones"][number];

export const TODAS_LAS_SECCIONES = "__todas__";

export interface MisEstudiantesFiltrosProps {
  secciones: SeccionEstudiantesDocente[];
  totalUnicos: number;
  seccionSeleccionada: string;
  onSeccionChange: (seccionId: string) => void;
  seccionActiva?: SeccionEstudiantesDocente;
  busqueda: string;
  onBusquedaChange: (valor: string) => void;
}

export function MisEstudiantesFiltros({
  secciones,
  totalUnicos,
  seccionSeleccionada,
  onSeccionChange,
  seccionActiva,
  busqueda,
  onBusquedaChange,
}: MisEstudiantesFiltrosProps) {
  if (secciones.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5" role="group">
          <Button
            type="button"
            size="sm"
            variant={seccionSeleccionada === TODAS_LAS_SECCIONES ? "default" : "outline"}
            className="h-8 rounded-full px-3 text-xs"
            onClick={() => onSeccionChange(TODAS_LAS_SECCIONES)}
          >
            Todas ({totalUnicos})
          </Button>
          {secciones.map((sec) => (
            <Button
              key={sec.seccionId}
              type="button"
              size="sm"
              variant={seccionSeleccionada === sec.seccionId ? "default" : "outline"}
              className="h-8 rounded-full px-3 text-xs"
              onClick={() => onSeccionChange(sec.seccionId)}
            >
              {sec.seccionNombre} ({sec.total})
            </Button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <HugeiconsIcon
            icon={Search01Icon}
            size={15}
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
          />
          <Input
            value={busqueda}
            onChange={(e) => onBusquedaChange(e.target.value)}
            placeholder="Buscar por nombre, código, DNI..."
            className="h-9 pl-9 text-sm"
          />
        </div>
      </div>

      {seccionActiva && seccionActiva.cursos.length > 0 && (
        <div className="bg-muted/40 border-border/70 flex flex-wrap items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs">
          <span className="text-muted-foreground font-medium">
            Aulas en {seccionActiva.seccionNombre}:
          </span>
          {seccionActiva.cursos.map((curso) => (
            <Link
              key={curso.cursoSeccionId}
              href={`/admin/aula-virtual/${curso.cursoSeccionId}`}
              className="bg-background border-border hover:border-primary/40 hover:text-primary inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium transition-colors"
            >
              <HugeiconsIcon icon={BookOpen01Icon} size={13} />
              {curso.cursoNombre}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

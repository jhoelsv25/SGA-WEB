"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Award01Icon,
  BookOpen01Icon,
  ChartBarLineIcon,
  Comment01Icon,
  ShieldAlertIcon,
  Task01Icon,
} from "@hugeicons/core-free-icons";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";

export interface AulaTabsNavProps {
  unidadesCount?: number;
  puedeAdministrar: boolean;
  puedeVerModeracion?: boolean;
  esDirectivo: boolean;
  esApoderado: boolean;
}

export function AulaTabsNav({
  puedeAdministrar,
  puedeVerModeracion = false,
  esDirectivo,
  esApoderado,
}: AulaTabsNavProps) {
  return (
    <div className="border-border/70 flex flex-col gap-3 border-b pb-0 sm:flex-row sm:items-center sm:justify-between">
      {/* Lista de pestañas horizontales limpias estilo Google Classroom */}
      {/* El alto debe seguir a las pestañas: con el alto fijo de la lista, la barra se
          desplazaba hacia arriba al usar la rueda. */}
      <TabsList className="flex w-full scrollbar-none items-center justify-start gap-1 overflow-x-auto overflow-y-hidden bg-transparent p-0 pb-px group-data-horizontal/tabs:h-auto *:after:hidden sm:w-auto">
        {/* Pestaña: Materiales */}
        <TabsTrigger
          value="materiales"
          className="data-[state=active]:text-primary data-[state=active]:border-b-primary hover:text-foreground text-muted-foreground relative -mb-px flex h-11 shrink-0 items-center gap-2 rounded-none border-b-2 border-transparent px-3.5 text-xs font-medium transition-all duration-200 data-[state=active]:font-semibold sm:text-sm"
        >
          <HugeiconsIcon icon={BookOpen01Icon} size={18} />
          <span>
            <span className="hidden xl:inline">Materiales de Reforzamiento</span>
            <span className="inline xl:hidden">Materiales</span>
          </span>
        </TabsTrigger>

        {/* Pestaña: Tareas y Evaluaciones */}
        <TabsTrigger
          value="tareas"
          className="data-[state=active]:text-primary data-[state=active]:border-b-primary hover:text-foreground text-muted-foreground relative -mb-px flex h-11 shrink-0 items-center gap-2 rounded-none border-b-2 border-transparent px-3.5 text-xs font-medium transition-all duration-200 data-[state=active]:font-semibold sm:text-sm"
        >
          <HugeiconsIcon icon={Task01Icon} size={18} />
          <span>
            <span className="hidden xl:inline">Tareas y Evaluaciones</span>
            <span className="inline xl:hidden">Tareas</span>
          </span>
        </TabsTrigger>

        {/* Pestaña: Muro */}
        {!esApoderado && (
          <TabsTrigger
            value="muro"
            className="data-[state=active]:text-primary data-[state=active]:border-b-primary hover:text-foreground text-muted-foreground relative -mb-px flex h-11 shrink-0 items-center gap-2 rounded-none border-b-2 border-transparent px-3.5 text-xs font-medium transition-all duration-200 data-[state=active]:font-semibold sm:text-sm"
          >
            <HugeiconsIcon icon={Comment01Icon} size={18} />
            <span>Muro</span>
          </TabsTrigger>
        )}

        {/* Pestañas para Docentes y Directivos */}
        {puedeAdministrar || esDirectivo ? (
          <>
            <TabsTrigger
              value="libro-notas"
              className="data-[state=active]:text-primary data-[state=active]:border-b-primary hover:text-foreground text-muted-foreground relative -mb-px flex h-11 shrink-0 items-center gap-2 rounded-none border-b-2 border-transparent px-3.5 text-xs font-medium transition-all duration-200 data-[state=active]:font-semibold sm:text-sm"
            >
              <HugeiconsIcon icon={ChartBarLineIcon} size={18} />
              <span>
                <span className="hidden xl:inline">Libro de Calificaciones</span>
                <span className="inline xl:hidden">Calificaciones</span>
              </span>
            </TabsTrigger>

            {(puedeAdministrar || puedeVerModeracion) && (
              <TabsTrigger
                value="moderacion"
                className="data-[state=active]:text-primary data-[state=active]:border-b-primary hover:text-foreground text-muted-foreground relative -mb-px flex h-11 shrink-0 items-center gap-2 rounded-none border-b-2 border-transparent px-3.5 text-xs font-medium transition-all duration-200 data-[state=active]:font-semibold sm:text-sm"
              >
                <HugeiconsIcon icon={ShieldAlertIcon} size={18} />
                <span>Moderación</span>
              </TabsTrigger>
            )}
          </>
        ) : (
          <TabsTrigger
            value="mis-notas"
            className="data-[state=active]:text-primary data-[state=active]:border-b-primary hover:text-foreground text-muted-foreground relative -mb-px flex h-11 shrink-0 items-center gap-2 rounded-none border-b-2 border-transparent px-3.5 text-xs font-medium transition-all duration-200 data-[state=active]:font-semibold sm:text-sm"
          >
            <HugeiconsIcon icon={Award01Icon} size={18} />
            <span>
              <span className="hidden xl:inline">
                {esApoderado ? "Calificaciones" : "Mis Calificaciones"}
              </span>
              <span className="inline xl:hidden">{esApoderado ? "Notas" : "Mis Notas"}</span>
            </span>
          </TabsTrigger>
        )}
      </TabsList>

      {/* Indicador contextual de rol en el aula */}
      <div className="hidden items-center gap-2 pr-2 pb-2 sm:flex sm:pb-0">
        {esDirectivo && (
          <span className="border-primary/20 bg-primary/10 text-primary inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold">
            <span className="bg-primary size-1.5 rounded-full" />
            Supervisión Directiva
          </span>
        )}
        {puedeAdministrar && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Docente de Aula
          </span>
        )}
        {!esDirectivo && !puedeAdministrar && !esApoderado && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
            <span className="size-1.5 rounded-full bg-blue-500" />
            Estudiante
          </span>
        )}
        {esApoderado && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
            <span className="size-1.5 rounded-full bg-amber-500" />
            Apoderado
          </span>
        )}
      </div>
    </div>
  );
}

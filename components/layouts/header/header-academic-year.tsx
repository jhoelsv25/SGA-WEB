"use client";

import * as React from "react";
import { useSidebar } from "@/components/ui/sidebar";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { SelectOption } from "@/components/common/select";
import { useAnioLectivo } from "@/features/anio-escolar/anio-lectivo-context";
import { anioDeReferencia, sePuedeElegir } from "@/features/anio-escolar/seleccion-anio";
import { formatoFecha } from "@/features/anio-escolar/utils";
import type { AnioAcademico, EstadoAnio } from "@/features/anio-escolar/types";

const DETALLE_ANIO: Record<EstadoAnio, string> = {
  en_curso: "Periodo escolar en curso",
  reabierto: "Reabierto",
  planificado: "Aún no inicia. No se puede elegir.",
  cerrado: "Año anterior, concluido",
};

const ORDEN_GRUPO = ["En curso", "Anteriores", "No disponibles"] as const;

function detalleDeAnio(anio: AnioAcademico): string {
  if (anio.estado === "reabierto" && anio.reabiertoHasta) {
    return `Reabierto hasta ${formatoFecha(anio.reabiertoHasta)}`;
  }
  return DETALLE_ANIO[anio.estado];
}

function grupoDe(anio: AnioAcademico, referencia?: AnioAcademico): (typeof ORDEN_GRUPO)[number] {
  if (anio.estado === "en_curso" || anio.estado === "reabierto") return "En curso";
  if (sePuedeElegir(anio, referencia)) return "Anteriores";
  return "No disponibles";
}

function descripcionDeOpcion(anio: AnioAcademico, referencia?: AnioAcademico): string {
  if (sePuedeElegir(anio, referencia)) return detalleDeAnio(anio);
  if (anio.estado === "planificado") return DETALLE_ANIO.planificado;
  return "Es posterior al año en curso.";
}

function ChipAnioLectivo({
  children,
  ariaLabel,
}: {
  children: React.ReactNode;
  ariaLabel?: string;
}) {
  return (
    <div
      role="status"
      aria-label={ariaLabel}
      className="bg-primary text-primary-foreground flex h-9 items-center gap-1.5 px-2.5 text-xs font-semibold sm:h-8 sm:px-3"
    >
      <HugeiconsIcon icon={Calendar03Icon} className="size-3.5 shrink-0" />
      {children}
    </div>
  );
}

export function HeaderAcademicYearSelect() {
  const { anio, anios, cargando, seleccionar } = useAnioLectivo();
  // En celular la etiqueta es corta para que el resto de la cabecera quepa
  const { isMobile } = useSidebar();
  const referencia = anioDeReferencia(anios);
  const opciones = React.useMemo(
    () =>
      [...anios]
        .sort((a, b) => {
          const grupo =
            ORDEN_GRUPO.indexOf(grupoDe(a, referencia)) -
            ORDEN_GRUPO.indexOf(grupoDe(b, referencia));
          if (grupo !== 0) return grupo;
          return b.anio - a.anio;
        })
        .map((item) => ({
          value: item.id,
          label: isMobile ? String(item.anio) : `Año ${item.anio}`,
          description: descripcionDeOpcion(item, referencia),
          disabled: !sePuedeElegir(item, referencia),
          group: grupoDe(item, referencia),
          icon: <HugeiconsIcon icon={Calendar03Icon} className="text-primary size-3.5" />,
        })),
    [anios, referencia, isMobile],
  );

  if (cargando) {
    return (
      <ChipAnioLectivo ariaLabel="Cargando año académico">
        <span className="text-xs font-semibold sm:hidden">…</span>
        <span className="hidden text-xs font-semibold sm:inline">Cargando…</span>
      </ChipAnioLectivo>
    );
  }

  return (
    <SelectOption
      options={opciones}
      value={anio?.id}
      onSelect={seleccionar}
      placeholder="Sin año"
      searchPlaceholder="Buscar año académico..."
      emptyMessage="No hay años académicos."
      // Segmento izquierdo de la píldora: fondo sólido primario en una sola línea.
      className="bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground dark:bg-primary dark:hover:bg-primary/90 aria-expanded:bg-primary aria-expanded:text-primary-foreground dark:aria-expanded:bg-primary [&_svg]:text-primary-foreground h-9 min-h-9 w-auto min-w-0 shrink rounded-none border-0 px-2.5 py-1 text-xs font-semibold shadow-none sm:h-8 sm:min-h-8 sm:px-3 [&_span>span.text-muted-foreground]:hidden [&_svg]:opacity-100"
    />
  );
}

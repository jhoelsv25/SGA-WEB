"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { BookOpen01Icon } from "@hugeicons/core-free-icons";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { bimestreDelDia, type MomentoDelAnio } from "@/features/anio-escolar/bimestre-del-dia";
import { useAnioVigenteQuery } from "@/features/anio-escolar/hooks";
import { formatoFecha } from "@/features/anio-escolar/utils";
import { fechaEnColegio } from "@/lib/formatters/date";
import { cn } from "@/lib/utils";

/** Fecha de hoy en el colegio; cambia sola si la pantalla queda abierta pasada la medianoche. */
function useHoyEnColegio(): string {
  const [hoy, setHoy] = React.useState(() => fechaEnColegio());
  React.useEffect(() => {
    const intervalo = setInterval(() => setHoy(fechaEnColegio()), 60_000);
    return () => clearInterval(intervalo);
  }, []);
  return hoy;
}

function textos(momento: MomentoDelAnio) {
  if (momento.tipo === "bimestre") {
    const { nombre, fechaFin } = momento.bimestre;
    return {
      corto: `${nombre} Bim.`,
      titulo: `${nombre} Bimestre`,
      detalle: `Hasta el ${formatoFecha(fechaFin)}`,
    };
  }
  if (momento.tipo === "receso") {
    const { nombre, fechaInicio } = momento.siguiente;
    return {
      corto: "Receso",
      titulo: "Sin clases de bimestre",
      detalle: `El ${nombre} inicia el ${formatoFecha(fechaInicio)}`,
    };
  }
  return { corto: "Fin de año", titulo: "Bimestres concluidos", detalle: "Año escolar vigente" };
}

/** Bimestre en el que está el colegio hoy. No depende del año lectivo elegido para consultar. */
export function HeaderBimestre() {
  const { data: anio } = useAnioVigenteQuery();
  const hoy = useHoyEnColegio();
  const momento = anio ? bimestreDelDia(anio.bimestres, hoy) : null;
  if (!anio || !momento) return null;

  const { corto, titulo, detalle } = textos(momento);
  const actual = momento.tipo === "bimestre" ? momento.bimestre.id : null;

  return (
    <Popover>
      <PopoverTrigger
        data-etiqueta-periodo
        aria-label={`Hoy: ${titulo}. ${detalle}`}
        className="border-primary/40 bg-primary/10 text-primary hover:bg-primary/15 focus-visible:ring-primary/25 dark:text-foreground flex h-11 shrink-0 items-center gap-1.5 rounded-full border px-2 text-xs font-semibold outline-none focus-visible:ring-2 sm:h-auto sm:min-h-8 sm:px-3.5 sm:py-1"
      >
        <HugeiconsIcon icon={BookOpen01Icon} className="hidden size-3.5 shrink-0 sm:block" />
        <span className="whitespace-nowrap lg:hidden">{corto}</span>
        <span className="hidden flex-col text-left lg:flex">
          <span>{titulo}</span>
          <span className="font-normal opacity-85">{detalle}</span>
        </span>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72">
        <p className="font-semibold">Bimestres {anio.anio}</p>
        <p className="text-muted-foreground text-xs">
          Hoy {formatoFecha(hoy)}: {titulo}. {detalle}.
        </p>
        <ul className="space-y-1">
          {[...anio.bimestres]
            .sort((a, b) => a.numero - b.numero)
            .map((b) => (
              <li
                key={b.id}
                aria-current={b.id === actual ? "date" : undefined}
                className={cn(
                  "flex justify-between gap-3 rounded-lg px-2 py-1.5 text-xs",
                  b.id === actual && "bg-primary/10 font-semibold",
                )}
              >
                <span>{b.nombre} Bimestre</span>
                <span className="tabular-nums">
                  {formatoFecha(b.fechaInicio)} – {formatoFecha(b.fechaFin)}
                </span>
              </li>
            ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

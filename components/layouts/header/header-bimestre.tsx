"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { BookOpen01Icon, Calendar03Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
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

function textos(momento: MomentoDelAnio, etiqueta: string, abreviatura: string) {
  if (momento.tipo === "bimestre") {
    const { nombre, fechaFin } = momento.bimestre;
    return {
      corto: `${nombre} ${abreviatura}`,
      titulo: `${nombre} ${etiqueta}`,
      detalle: `Hasta el ${formatoFecha(fechaFin)}`,
    };
  }
  if (momento.tipo === "receso") {
    const { nombre, fechaInicio } = momento.siguiente;
    return {
      corto: "Receso",
      titulo: "Entre periodos de clases",
      detalle: `El ${nombre} inicia el ${formatoFecha(fechaInicio)}`,
    };
  }
  return { corto: "Fin de año", titulo: "Periodos concluidos", detalle: "Año escolar vigente" };
}

/** Bimestre en el que está el colegio hoy. No depende del año lectivo elegido para consultar. */
export function HeaderBimestre() {
  const { data: anio } = useAnioVigenteQuery();
  const hoy = useHoyEnColegio();
  const momento = anio ? bimestreDelDia(anio.bimestres, hoy) : null;
  if (!anio || !momento) return null;

  const esTrimestral = anio.tipoPeriodo === "trimestre";
  const etiqueta = esTrimestral ? "Trimestre" : "Bimestre";
  const { corto, titulo, detalle } = textos(momento, etiqueta, esTrimestral ? "Trim." : "Bim.");
  const actual = momento.tipo === "bimestre" ? momento.bimestre.id : null;

  return (
    <Popover>
      <PopoverTrigger
        data-etiqueta-periodo
        aria-label={`Hoy: ${titulo}. ${detalle}`}
        className="border-primary/25 bg-primary/10 text-primary hover:bg-primary/15 focus-visible:ring-primary/25 dark:text-foreground flex h-9 shrink-0 items-center gap-1.5 border-l px-2.5 text-xs font-semibold outline-none focus-visible:ring-2 sm:h-8 sm:px-3"
      >
        <HugeiconsIcon icon={BookOpen01Icon} className="hidden size-3.5 shrink-0 sm:block" />
        <span className="whitespace-nowrap lg:hidden">{corto}</span>
        <span className="hidden whitespace-nowrap lg:inline">{titulo}</span>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 overflow-hidden p-0">
        <div className="bg-muted/35 border-b px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <HugeiconsIcon icon={Calendar03Icon} className="text-primary size-4 shrink-0" />
              <p className="text-sm font-semibold">
                {etiqueta}s {anio.anio}
              </p>
            </div>
            <Badge variant="secondary" className="text-[11px] font-medium tabular-nums">
              Hoy {formatoFecha(hoy)}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-0.5 text-xs">
            {titulo} · {detalle}
          </p>
        </div>

        <ul className="space-y-1 p-2">
          {[...anio.bimestres]
            .sort((a, b) => a.numero - b.numero)
            .map((b) => {
              const esActual = b.id === actual;
              const yaConcluyo = !esActual && hoy > b.fechaFin;
              return (
                <li
                  key={b.id}
                  aria-current={esActual ? "date" : undefined}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors",
                    esActual
                      ? "bg-primary/10 text-primary ring-primary/20 font-semibold ring-1"
                      : yaConcluyo
                        ? "text-muted-foreground"
                        : "text-foreground",
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    {esActual ? (
                      <span className="bg-primary size-2 shrink-0 rounded-full" />
                    ) : yaConcluyo ? (
                      <HugeiconsIcon
                        icon={CheckmarkCircle02Icon}
                        className="text-muted-foreground/70 size-3.5 shrink-0"
                      />
                    ) : (
                      <span className="border-muted-foreground/40 size-2 shrink-0 rounded-full border" />
                    )}
                    <span className="truncate">
                      {b.nombre} {etiqueta}
                    </span>
                    {esActual && (
                      <Badge className="h-4 px-1.5 text-[10px] font-semibold">Actual</Badge>
                    )}
                  </div>
                  <span className="shrink-0 text-[11px] tabular-nums opacity-85">
                    {formatoFecha(b.fechaInicio)} – {formatoFecha(b.fechaFin)}
                  </span>
                </li>
              );
            })}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

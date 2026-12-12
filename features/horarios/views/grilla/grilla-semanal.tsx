"use client";

import * as React from "react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Calendar03Icon,
  Clock01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import type { AnioAcademico } from "@/features/anio-escolar";
import { cn } from "@/lib/utils";
import type { BloqueHorario, BloquePropuesta, CargaItemHorario } from "../../types";
import { DIAS_SEMANA, convertirHoraAMinutos } from "../../utils";
import { CeldaBloque } from "./celda-bloque";
import { CeldaPropuesta } from "./celda-propuesta";
import { CeldaVacia } from "./celda-vacia";
import { GrillaEmptyState } from "./grilla-empty-state";
import { useFranjasHorarias } from "./hooks/use-franjas-horarias";

const MESES_CORTOS = [
  "ene.",
  "feb.",
  "mar.",
  "abr.",
  "may.",
  "jun.",
  "jul.",
  "ago.",
  "sep.",
  "oct.",
  "nov.",
  "dic.",
];

function obtenerHoyLimaUtc(): { hoyUtc: Date; hoyIso: string; lunesActualUtc: Date } {
  const hoyIso = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const [anio, mes, dia] = hoyIso.split("-").map(Number);
  const hoyUtc = new Date(Date.UTC(anio, mes - 1, dia));
  const diaSemana = hoyUtc.getUTCDay(); // 0=Dom, 1=Lun, ..., 6=Sab
  const offsetLunes = diaSemana === 0 ? -6 : 1 - diaSemana;
  const lunesActualUtc = new Date(hoyUtc);
  lunesActualUtc.setUTCDate(hoyUtc.getUTCDate() + offsetLunes);
  return { hoyUtc, hoyIso, lunesActualUtc };
}

/** Calcula las fechas (DD/MM e ISO) de lunes a viernes para la semana desplazada en `semanaOffset`. */
function calcularSemanaLima(semanaOffset: number): {
  dias: Record<number, { etiqueta: string; iso: string; esHoy: boolean }>;
  rangoLabel: string;
  lunesIso: string;
  viernesIso: string;
} {
  const { hoyIso, lunesActualUtc } = obtenerHoyLimaUtc();
  const lunes = new Date(lunesActualUtc);
  lunes.setUTCDate(lunesActualUtc.getUTCDate() + semanaOffset * 7);

  const dias: Record<number, { etiqueta: string; iso: string; esHoy: boolean }> = {};
  const fechas: Date[] = [];
  for (let i = 0; i < 5; i++) {
    const fecha = new Date(lunes);
    fecha.setUTCDate(lunes.getUTCDate() + i);
    fechas.push(fecha);
    const dd = String(fecha.getUTCDate()).padStart(2, "0");
    const mm = String(fecha.getUTCMonth() + 1).padStart(2, "0");
    const iso = `${fecha.getUTCFullYear()}-${mm}-${dd}`;
    dias[i + 1] = { etiqueta: `${dd}/${mm}`, iso, esHoy: iso === hoyIso };
  }

  const primero = fechas[0]!;
  const ultimo = fechas[4]!;
  const d1 = String(primero.getUTCDate()).padStart(2, "0");
  const d5 = String(ultimo.getUTCDate()).padStart(2, "0");
  const m1 = MESES_CORTOS[primero.getUTCMonth()];
  const m5 = MESES_CORTOS[ultimo.getUTCMonth()];
  const y1 = primero.getUTCFullYear();
  const y5 = ultimo.getUTCFullYear();

  const rangoLabel =
    y1 === y5
      ? m1 === m5
        ? `${d1} – ${d5} ${m5} ${y5}`
        : `${d1} ${m1} – ${d5} ${m5} ${y5}`
      : `${d1} ${m1} ${y1} – ${d5} ${m5} ${y5}`;

  return { dias, rangoLabel, lunesIso: dias[1]!.iso, viernesIso: dias[5]!.iso };
}

function offsetDesdeFechaIso(fechaIso: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(fechaIso);
  if (!match) return null;
  const objetivo = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  const diaSemana = objetivo.getUTCDay();
  const offsetLunes = diaSemana === 0 ? -6 : 1 - diaSemana;
  const lunesObjetivo = new Date(objetivo);
  lunesObjetivo.setUTCDate(objetivo.getUTCDate() + offsetLunes);
  const { lunesActualUtc } = obtenerHoyLimaUtc();
  const diffDias = Math.round(
    (lunesObjetivo.getTime() - lunesActualUtc.getTime()) / (24 * 60 * 60 * 1000),
  );
  return Math.round(diffDias / 7);
}

interface GrillaSemanalProps {
  bloques: BloqueHorario[];
  bloquesPropuestos: BloquePropuesta[];
  anioAcademico?: AnioAcademico | null;
  puedeGestionar: boolean;
  docenteFiltroNombre?: string | null;
  docenteIdPorCursoSeccion?: Record<string, string>;
  cursoSeleccionado?: CargaItemHorario | null;
  onAsignarCursoASlot: (
    diaSemana: number,
    horaInicio: string,
    horaFin: string,
    tipoBloque: "clase" | "receso",
    cursoSeccionId?: string | null,
  ) => void;
  onAbrirNuevoBloque: (
    diaSemana: number,
    horaInicio?: string,
    horaFin?: string,
    tipoBloque?: "clase" | "receso",
  ) => void;
  onEditarBloque: (bloque: BloqueHorario) => void;
  onEliminarBloque: (bloque: BloqueHorario) => void;
  onObservarBloque?: (bloque: BloqueHorario, fechaClase?: string) => void;
  onProponerGrilla?: () => void;
}

export function GrillaSemanal({
  bloques,
  bloquesPropuestos,
  anioAcademico = null,
  puedeGestionar,
  docenteFiltroNombre,
  docenteIdPorCursoSeccion,
  cursoSeleccionado = null,
  onAsignarCursoASlot,
  onAbrirNuevoBloque,
  onEditarBloque,
  onEliminarBloque,
  onObservarBloque,
  onProponerGrilla,
}: GrillaSemanalProps) {
  const [semanaOffset, setSemanaOffset] = React.useState(0);

  const fechaInicioAnio = anioAcademico?.fechaInicio?.slice(0, 10) ?? null;
  const fechaFinAnio = anioAcademico?.fechaFin?.slice(0, 10) ?? null;
  const minOffset = fechaInicioAnio ? offsetDesdeFechaIso(fechaInicioAnio) : null;
  const maxOffset = fechaFinAnio ? offsetDesdeFechaIso(fechaFinAnio) : null;

  const limitarOffset = (valor: number): number => {
    let res = valor;
    if (minOffset !== null && res < minOffset) res = minOffset;
    if (maxOffset !== null && res > maxOffset) res = maxOffset;
    return res;
  };

  const offsetEfectivo = limitarOffset(semanaOffset);
  const puedeAnterior = minOffset === null || offsetEfectivo > minOffset;
  const puedeSiguiente = maxOffset === null || offsetEfectivo < maxOffset;
  const hoyEnRango =
    (minOffset === null || 0 >= minOffset) && (maxOffset === null || 0 <= maxOffset);

  // Franjas horarias y duración base calculadas exclusivamente a partir de los datos
  const { franjas, duracionBaseClase, tieneContenido } = useFranjasHorarias(
    bloques,
    bloquesPropuestos,
  );

  // Estado vacío explicativo si no hay bloques ni grilla propuesta
  if (!tieneContenido) {
    return <GrillaEmptyState puedeGestionar={puedeGestionar} onProponerGrilla={onProponerGrilla} />;
  }

  // Rastreo de celdas cubiertas por bloques con rowSpan durante el render
  const cubiertoHastaMinuto = new Map<number, number>();
  const {
    dias: fechasSemana,
    rangoLabel,
    lunesIso,
    viernesIso,
  } = calcularSemanaLima(offsetEfectivo);

  const periodoSemana = anioAcademico?.bimestres?.find((b) => {
    const ini = b.fechaInicio.slice(0, 10);
    const fin = b.fechaFin.slice(0, 10);
    return lunesIso <= fin && viernesIso >= ini;
  });

  const fechaInputValor =
    fechaInicioAnio && lunesIso < fechaInicioAnio
      ? fechaInicioAnio
      : fechaFinAnio && lunesIso > fechaFinAnio
        ? fechaFinAnio
        : lunesIso;

  return (
    <div className="border-border/80 bg-card w-full overflow-hidden rounded-xl border shadow-sm">
      {/* Navegación por semana / fecha ligada al año académico y sus periodos */}
      <div className="border-border/60 bg-muted/20 flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!puedeAnterior}
            onClick={() => setSemanaOffset(limitarOffset(offsetEfectivo - 1))}
            className="h-7.5 w-7.5 rounded-lg p-0"
            title="Semana anterior"
            aria-label="Semana anterior"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant={offsetEfectivo === 0 && hoyEnRango ? "secondary" : "outline"}
            size="sm"
            disabled={!hoyEnRango}
            onClick={() => setSemanaOffset(0)}
            className="h-7.5 rounded-lg px-2.5 text-xs font-semibold"
            title={
              hoyEnRango
                ? "Ir a la semana actual"
                : "La fecha actual está fuera del rango del año académico"
            }
          >
            Hoy
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!puedeSiguiente}
            onClick={() => setSemanaOffset(limitarOffset(offsetEfectivo + 1))}
            className="h-7.5 w-7.5 rounded-lg p-0"
            title="Semana siguiente"
            aria-label="Semana siguiente"
          >
            <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" />
          </Button>

          <div className="ml-1 flex flex-wrap items-center gap-1.5 text-xs">
            <HugeiconsIcon icon={Calendar03Icon} className="text-primary size-3.5 shrink-0" />
            <span className="text-foreground font-bold">{rangoLabel}</span>
            {periodoSemana ? (
              <span className="border-primary/25 bg-primary/10 text-primary rounded-full border px-2 py-0.5 text-[10px] font-semibold">
                {periodoSemana.nombre}
              </span>
            ) : anioAcademico ? (
              <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[10px] font-medium">
                Año {anioAcademico.anio}
              </span>
            ) : null}
            {offsetEfectivo === 0 && hoyEnRango ? (
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                Semana actual
              </span>
            ) : null}
          </div>
        </div>

        <label className="text-muted-foreground flex items-center gap-1.5 text-[11px]">
          <span className="hidden sm:inline">Ir a fecha:</span>
          <input
            type="date"
            value={fechaInputValor}
            min={fechaInicioAnio ?? undefined}
            max={fechaFinAnio ?? undefined}
            onChange={(e) => {
              const nuevoOffset = offsetDesdeFechaIso(e.target.value);
              if (nuevoOffset !== null) setSemanaOffset(limitarOffset(nuevoOffset));
            }}
            className="border-border/70 bg-background text-foreground focus:border-primary h-7.5 rounded-lg border px-2 font-mono text-[11px] outline-none"
            aria-label="Ir a una fecha específica dentro del año académico"
          />
        </label>
      </div>

      <div className="w-full overflow-x-auto">
        <table
          className="w-full min-w-180 border-collapse text-left"
          aria-label="Horario semanal de clases"
        >
          <caption className="sr-only">
            Horario semanal de clases por día y franja horaria de la sección
          </caption>
          <thead>
            <tr className="border-border/60 bg-muted/30 border-b">
              <th
                scope="col"
                className="border-border/60 bg-muted/50 text-muted-foreground sticky left-0 z-10 w-36 min-w-36 border-r p-3 text-center text-xs font-semibold"
              >
                <div className="flex items-center justify-center gap-1.5">
                  <HugeiconsIcon icon={Clock01Icon} className="text-muted-foreground size-3.5" />
                  <span>Hora</span>
                </div>
              </th>
              {DIAS_SEMANA.map((dia) => {
                const infoFecha = fechasSemana[dia.dia];
                return (
                  <th
                    key={dia.dia}
                    scope="col"
                    className={cn(
                      "border-border/60 text-foreground w-[18%] border-r px-3 py-2.5 text-center text-xs font-bold tracking-wider uppercase last:border-r-0",
                      infoFecha?.esHoy && "bg-primary/10 text-primary",
                    )}
                  >
                    <div className="flex flex-col items-center gap-0.5">
                      <span>{dia.nombre}</span>
                      {infoFecha ? (
                        <span
                          className={cn(
                            "font-mono text-[11px] font-medium tracking-normal normal-case",
                            infoFecha.esHoy
                              ? "text-primary font-semibold"
                              : "text-muted-foreground",
                          )}
                        >
                          {infoFecha.etiqueta}
                          {infoFecha.esHoy ? " · hoy" : ""}
                        </span>
                      ) : null}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-border/50 divide-y text-xs">
            {franjas.map((franja, indexFranja) => {
              const esHoraEnPunto = franja.inicio.endsWith(":00");

              return (
                <tr
                  key={`${franja.inicio}-${franja.fin}`}
                  className={cn(
                    "hover:bg-muted/10 h-[34px] transition-colors",
                    esHoraEnPunto && "border-t-border/70 border-t-2",
                  )}
                >
                  {/* Encabezado de fila con hora */}
                  <th
                    scope="row"
                    className={cn(
                      "border-border/60 bg-muted/10 text-foreground sticky left-0 z-10 w-36 min-w-36 border-r px-2 py-1 text-center font-mono shadow-xs select-none",
                      esHoraEnPunto && "bg-muted/25 font-bold",
                    )}
                  >
                    <div className="flex items-center justify-center gap-1.5 whitespace-nowrap">
                      <span
                        className={cn(
                          "text-xs tracking-tight",
                          esHoraEnPunto
                            ? "text-foreground font-bold"
                            : "text-foreground/80 font-medium",
                        )}
                      >
                        {franja.inicio}
                      </span>
                      <span className="text-muted-foreground/50 text-[10px] select-none">–</span>
                      <span
                        className={cn(
                          "text-xs tracking-tight",
                          esHoraEnPunto
                            ? "text-foreground/90 font-semibold"
                            : "text-muted-foreground font-medium",
                        )}
                      >
                        {franja.fin}
                      </span>
                    </div>
                  </th>

                  {/* Celdas por día escolar (lunes a viernes) */}
                  {DIAS_SEMANA.map((dia) => {
                    const cubiertoHasta = cubiertoHastaMinuto.get(dia.dia) ?? 0;
                    if (cubiertoHasta > franja.minInicio) {
                      return null;
                    }

                    // 1. Bloque registrado existente
                    const bloqueExistente = bloques.find(
                      (b) => b.diaSemana === dia.dia && b.horaInicio === franja.inicio,
                    );

                    if (bloqueExistente) {
                      const minFinBloque = convertirHoraAMinutos(bloqueExistente.horaFin);
                      let span = 0;
                      for (let k = indexFranja; k < franjas.length; k++) {
                        if (franjas[k]!.minFin <= minFinBloque) {
                          span++;
                        } else {
                          break;
                        }
                      }
                      if (span < 1) span = 1;
                      cubiertoHastaMinuto.set(dia.dia, minFinBloque);

                      return (
                        <td
                          key={`${dia.dia}-${franja.inicio}`}
                          rowSpan={span}
                          className={cn(
                            "border-border/60 h-full border-r p-1 align-top last:border-r-0",
                            esHoraEnPunto && "border-t-border/70 border-t-2",
                          )}
                        >
                          <CeldaBloque
                            bloque={bloqueExistente}
                            docenteId={
                              bloqueExistente.cursoSeccionId
                                ? docenteIdPorCursoSeccion?.[bloqueExistente.cursoSeccionId]
                                : undefined
                            }
                            duracionBaseClase={duracionBaseClase}
                            span={span}
                            dimmed={Boolean(
                              docenteFiltroNombre &&
                              bloqueExistente.tipoBloque === "clase" &&
                              bloqueExistente.docenteNombre !== docenteFiltroNombre,
                            )}
                            puedeGestionar={puedeGestionar}
                            onEditar={onEditarBloque}
                            onEliminar={onEliminarBloque}
                            onObservar={
                              onObservarBloque
                                ? (b) => onObservarBloque(b, fechasSemana[b.diaSemana]?.iso)
                                : undefined
                            }
                          />
                        </td>
                      );
                    }

                    // 2. Franja propuesta por la API
                    const propuestaExistente = bloquesPropuestos.find(
                      (p) => p.diaSemana === dia.dia && p.horaInicio === franja.inicio,
                    );

                    if (propuestaExistente) {
                      const minFinProp = convertirHoraAMinutos(propuestaExistente.horaFin);
                      let span = 0;
                      for (let k = indexFranja; k < franjas.length; k++) {
                        if (franjas[k]!.minFin <= minFinProp) {
                          span++;
                        } else {
                          break;
                        }
                      }
                      if (span < 1) span = 1;
                      cubiertoHastaMinuto.set(dia.dia, minFinProp);

                      return (
                        <td
                          key={`${dia.dia}-${franja.inicio}`}
                          rowSpan={span}
                          className={cn(
                            "border-border/60 h-full border-r p-1 align-top last:border-r-0",
                            esHoraEnPunto && "border-t-border/70 border-t-2",
                          )}
                          onDragOver={(e) => {
                            if (!puedeGestionar || propuestaExistente.tipoBloque === "receso")
                              return;
                            e.preventDefault();
                            e.dataTransfer.dropEffect = "copy";
                          }}
                          onDrop={(e) => {
                            if (!puedeGestionar || propuestaExistente.tipoBloque === "receso")
                              return;
                            e.preventDefault();
                            try {
                              const data = JSON.parse(
                                e.dataTransfer.getData("application/json"),
                              ) as {
                                cursoSeccionId: string;
                              };
                              if (data.cursoSeccionId) {
                                onAsignarCursoASlot(
                                  dia.dia,
                                  propuestaExistente.horaInicio,
                                  propuestaExistente.horaFin,
                                  "clase",
                                  data.cursoSeccionId,
                                );
                              }
                            } catch {
                              // Drop no válido
                            }
                          }}
                        >
                          <CeldaPropuesta
                            propuesta={propuestaExistente}
                            diaNombre={dia.nombre}
                            span={span}
                            puedeGestionar={puedeGestionar}
                            cursoSeleccionado={cursoSeleccionado}
                            onAsignarCursoASlot={onAsignarCursoASlot}
                            onAbrirNuevoBloque={onAbrirNuevoBloque}
                          />
                        </td>
                      );
                    }

                    // 3. Franja vacía sin bloque ni propuesta
                    return (
                      <td
                        key={`${dia.dia}-${franja.inicio}`}
                        className={cn(
                          "border-border/60 border-r p-0.5 align-middle last:border-r-0",
                          esHoraEnPunto && "border-t-border/70 border-t-2",
                        )}
                      >
                        <CeldaVacia
                          diaSemana={dia.dia}
                          diaNombre={dia.nombre}
                          inicio={franja.inicio}
                          fin={franja.fin}
                          duracionSugeridaMinutos={duracionBaseClase ?? 45}
                          puedeGestionar={puedeGestionar}
                          cursoSeleccionado={cursoSeleccionado}
                          onAsignarCursoASlot={onAsignarCursoASlot}
                          onAbrirNuevoBloque={onAbrirNuevoBloque}
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

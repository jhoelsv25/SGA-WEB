"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { rutaLlamarLista } from "../consts";
import type { EstadoSesion, Sesion } from "../types";
import { claveDeFecha, lunesDe, sumarDias } from "../utils/semana";
import { EstadoSesionBadge } from "./estado-sesion";

const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

const COLOR: Record<EstadoSesion, string> = {
  pendiente: "border-border bg-muted/40",
  en_curso: "border-sky-500/50 bg-sky-500/10",
  cumplida: "border-emerald-500/50 bg-emerald-500/10",
  parcial: "border-amber-500/50 bg-amber-500/10",
  no_cumplida: "border-red-500/40 bg-red-500/10",
  justificada: "border-violet-500/40 bg-violet-500/10",
  reprogramada: "border-border bg-muted/40",
};

const corta = (fecha: string) => fecha.slice(5).split("-").reverse().join("/");

/** Las sesiones de una semana como un horario: los días en columnas y las horas en filas. */
export function HorarioSesiones({
  sesiones,
  onCorregirTema,
  onSolicitarJustificacion,
}: {
  sesiones: Sesion[];
  onCorregirTema: (sesion: Sesion) => void;
  onSolicitarJustificacion: (sesion: Sesion) => void;
}) {
  const hoy = claveDeFecha(new Date());
  const semanas = React.useMemo(
    () => [...new Set(sesiones.map((s) => lunesDe(s.fecha)))].sort(),
    [sesiones],
  );
  const [elegida, setElegida] = React.useState("");
  // Sin elegir: la semana actual o la última que ya pasó
  const semana = semanas.includes(elegida)
    ? elegida
    : (semanas.filter((s) => s <= hoy).at(-1) ?? semanas[0]);

  if (!semana) {
    return (
      <p className="border-border/80 bg-card text-muted-foreground rounded-2xl border border-dashed p-10 text-center text-sm">
        No hay sesiones en este periodo.
      </p>
    );
  }

  const deLaSemana = sesiones.filter((s) => lunesDe(s.fecha) === semana);
  const dias = DIAS.map((nombre, i) => ({ nombre, fecha: sumarDias(semana, i) })).filter(
    (d, i) => i < 5 || deLaSemana.some((s) => s.fecha.startsWith(d.fecha)),
  );
  const horas = [...new Set(deLaSemana.map((s) => `${s.horaInicio}–${s.horaFin}`))].sort();
  const indice = semanas.indexOf(semana);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Semana anterior"
          disabled={indice <= 0}
          onClick={() => setElegida(semanas[indice - 1])}
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
        </Button>
        <p className="min-w-48 text-center text-sm font-semibold" aria-live="polite">
          Semana del {corta(semana)} al {corta(dias[dias.length - 1].fecha)}
        </p>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Semana siguiente"
          disabled={indice >= semanas.length - 1}
          onClick={() => setElegida(semanas[indice + 1])}
        >
          <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
        </Button>
      </div>

      <div className="border-border/80 bg-card overflow-x-auto rounded-2xl border shadow-xs">
        <table className="w-full min-w-[760px] table-fixed border-collapse text-xs">
          <thead>
            <tr className="bg-muted/50">
              <th scope="col" className="w-24 p-2 text-left font-semibold">
                Hora
              </th>
              {dias.map((d) => (
                <th
                  key={d.fecha}
                  scope="col"
                  className={cn(
                    "border-border/60 border-l p-2 font-semibold",
                    d.fecha === hoy && "bg-primary text-primary-foreground",
                  )}
                >
                  {d.nombre}
                  <span className="block font-normal opacity-80">{corta(d.fecha)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {horas.map((hora) => (
              <tr key={hora} className="border-border/60 border-t">
                <th scope="row" className="p-2 text-left align-top font-mono font-semibold">
                  {hora}
                </th>
                {dias.map((d) => (
                  <td key={d.fecha} className="border-border/60 border-l p-1.5 align-top">
                    {deLaSemana
                      .filter(
                        (s) =>
                          s.fecha.startsWith(d.fecha) && `${s.horaInicio}–${s.horaFin}` === hora,
                      )
                      .map((s) => (
                        <div
                          key={s.id}
                          className={cn("space-y-1.5 rounded-xl border p-2", COLOR[s.estado])}
                        >
                          <div>
                            <p className="font-semibold">{s.cursoNombre}</p>
                            <p className="text-muted-foreground">{s.seccionNombre}</p>
                          </div>
                          {s.tema && (
                            <p className="line-clamp-2" title={s.tema}>
                              {s.tema}
                            </p>
                          )}
                          <EstadoSesionBadge sesion={s} />
                          <div className="flex flex-wrap gap-1">
                            {["en_curso", "cumplida", "parcial"].includes(s.estado) && (
                              <Button asChild size="sm" className="h-7 px-2 text-[11px]">
                                <Link href={rutaLlamarLista(s.id)}>Lista</Link>
                              </Button>
                            )}
                            {s.horaIngreso && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 px-2 text-[11px]"
                                onClick={() => onCorregirTema(s)}
                              >
                                Tema
                              </Button>
                            )}
                            {s.estado === "no_cumplida" &&
                              s.justificacion?.estado !== "solicitada" && (
                                <Button
                                  type="button"
                                  size="sm"
                                  className="h-7 px-2 text-[11px]"
                                  onClick={() => onSolicitarJustificacion(s)}
                                >
                                  Justificar
                                </Button>
                              )}
                          </div>
                        </div>
                      ))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { claveDeFecha, lunesDe, sumarDias } from "@/features/sesiones/utils/semana";

const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const corta = (fecha: string) => fecha.slice(5, 10).split("-").reverse().join("/");
const hhmm = (hora: string) => hora.slice(0, 5);

export interface ItemDeRejilla {
  id: string;
  /** AAAA-MM-DD (se ignora lo que venga después). */
  fecha: string;
  horaInicio: string;
  horaFin: string;
}

interface Props<T extends ItemDeRejilla> {
  items: readonly T[];
  /** La tarjeta de cada elemento; la rejilla solo coloca por día y hora. */
  renderItem: (item: T) => React.ReactNode;
  /** Semana (lunes AAAA-MM-DD) con la que abrir; sin ella, la actual o la última que ya pasó. */
  semanaInicial?: string;
  vacio?: string;
  /**
   * Modo controlado: la pantalla trae los datos de cada semana, así que la rejilla navega libremente
   * entre semanas (con o sin datos) y avisa cuál se eligió.
   */
  semana?: string;
  onCambiarSemana?: (lunes: string) => void;
}

/**
 * Horario semanal en tarjetas: días en columnas, horas en filas y una tarjeta por elemento. Sirve a cualquier
 * pantalla que tenga fecha y hora (sesiones, planificaciones…). Con navegación entre las semanas que tienen datos.
 */
export function RejillaSemanal<T extends ItemDeRejilla>({
  items,
  renderItem,
  semanaInicial,
  vacio = "No hay elementos en este periodo.",
  semana: semanaControlada,
  onCambiarSemana,
}: Props<T>) {
  const controlada = semanaControlada !== undefined && onCambiarSemana !== undefined;
  const hoy = claveDeFecha(new Date());
  const semanas = React.useMemo(
    () => [...new Set(items.map((s) => lunesDe(s.fecha.slice(0, 10))))].sort(),
    [items],
  );
  const [elegida, setElegida] = React.useState(semanaInicial ?? "");
  const semana = controlada
    ? semanaControlada
    : semanas.includes(elegida)
      ? elegida
      : (semanas.filter((s) => s <= hoy).at(-1) ?? semanas[0]);

  if (!semana) {
    return (
      <p className="border-border/80 bg-card text-muted-foreground rounded-2xl border border-dashed p-10 text-center text-sm">
        {vacio}
      </p>
    );
  }

  const deLaSemana = items.filter((s) => lunesDe(s.fecha.slice(0, 10)) === semana);
  const dias = DIAS.map((nombre, i) => ({ nombre, fecha: sumarDias(semana, i) })).filter(
    (d, i) => i < 5 || deLaSemana.some((s) => s.fecha.startsWith(d.fecha)),
  );
  const horas = [
    ...new Set(deLaSemana.map((s) => `${hhmm(s.horaInicio)}–${hhmm(s.horaFin)}`)),
  ].sort();
  const indice = semanas.indexOf(semana);
  const irA = (lunes: string) => (controlada ? onCambiarSemana(lunes) : setElegida(lunes));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Semana anterior"
          disabled={!controlada && indice <= 0}
          onClick={() => irA(controlada ? sumarDias(semana, -7) : semanas[indice - 1])}
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
        </Button>
        <p className="min-w-52 text-center text-sm font-semibold" aria-live="polite">
          Semana del {corta(semana)} al {corta(dias[dias.length - 1].fecha)}
        </p>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Semana siguiente"
          disabled={!controlada && indice >= semanas.length - 1}
          onClick={() => irA(controlada ? sumarDias(semana, 7) : semanas[indice + 1])}
        >
          <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
        </Button>
      </div>

      <div className="border-border/80 bg-card overflow-x-auto rounded-2xl border shadow-xs">
        <table className="w-full min-w-[820px] table-fixed border-collapse text-xs">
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
            {controlada && horas.length === 0 && (
              <tr>
                <td colSpan={dias.length + 1} className="text-muted-foreground p-8 text-center">
                  {vacio}
                </td>
              </tr>
            )}
            {horas.map((hora) => (
              <tr key={hora} className="border-border/60 border-t">
                <th scope="row" className="p-2 text-left align-top font-mono font-semibold">
                  {hora}
                </th>
                {dias.map((d) => (
                  <td
                    key={d.fecha}
                    className="border-border/60 space-y-1.5 border-l p-1.5 align-top"
                  >
                    {deLaSemana
                      .filter(
                        (s) =>
                          s.fecha.startsWith(d.fecha) &&
                          `${hhmm(s.horaInicio)}–${hhmm(s.horaFin)}` === hora,
                      )
                      .map((s) => (
                        <React.Fragment key={s.id}>{renderItem(s)}</React.Fragment>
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

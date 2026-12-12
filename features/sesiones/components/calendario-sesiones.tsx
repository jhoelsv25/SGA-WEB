"use client";

import { RejillaSemanal } from "@/components/common/rejilla-semanal";
import { cn } from "@/lib/utils";
import { EstadoSesionBadge } from "./estado-sesion";
import { COLOR_ESTADO_SESION } from "./tarjetas-sesiones-hoy";
import type { Sesion } from "../types";

/**
 * Las sesiones de una semana como calendario: un clic en la tarjeta abre su ficha. Sirve al seguimiento
 * y a las justificaciones; la pantalla trae los datos de la semana que se elige.
 */
export function CalendarioSesiones<T extends Sesion & { alerta?: boolean }>({
  sesiones,
  semana,
  onCambiarSemana,
  onSeleccionar,
  vacio,
  detalle,
}: {
  sesiones: readonly T[];
  /** Sin semana, la rejilla navega solo entre las semanas que tienen sesiones. */
  semana?: string;
  onCambiarSemana?: (lunes: string) => void;
  onSeleccionar: (sesion: T) => void;
  vacio?: string;
  /** Línea extra bajo el docente (por ejemplo «Vencida»). */
  detalle?: (sesion: T) => React.ReactNode;
}) {
  return (
    <RejillaSemanal
      items={sesiones}
      semana={semana}
      onCambiarSemana={onCambiarSemana}
      vacio={vacio ?? "No hay sesiones en esta semana."}
      renderItem={(s) => (
        <button
          type="button"
          onClick={() => onSeleccionar(s)}
          className={cn(
            "block w-full cursor-pointer space-y-1 rounded-xl border p-2 text-left transition-shadow hover:shadow-md",
            COLOR_ESTADO_SESION[s.estado],
            s.alerta && "ring-destructive/50 ring-2",
          )}
        >
          <span className="block leading-tight font-semibold">{s.cursoNombre}</span>
          <span className="text-muted-foreground block">{s.seccionNombre}</span>
          <span className="block truncate font-medium">{s.docenteNombre}</span>
          <EstadoSesionBadge sesion={s} />
          {detalle?.(s)}
        </button>
      )}
    />
  );
}

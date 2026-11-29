import type { UsuarioPermitido } from "../types";

export function parseUsuariosPermitidos(value: unknown): UsuarioPermitido[] {
  if (Array.isArray(value)) {
    return value as UsuarioPermitido[];
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean) as UsuarioPermitido[];
  }
  return [];
}

/** Nombre con el que se reconoce un equipo que pidió aprobación. */
export const nombreDeSolicitud = (numero: number) => `Kiosko ${numero}`;

/** Nombre simple y correlativo para un kiosko nuevo: «Kiosko 1», «Kiosko 2»… */
export function siguienteNombreKiosko(equipos: { nombre: string }[]): string {
  const usados = equipos.map((e) => Number(/^\s*kiosko\s+(\d+)\s*$/i.exec(e.nombre)?.[1] ?? 0));
  return `Kiosko ${Math.max(0, ...usados) + 1}`;
}

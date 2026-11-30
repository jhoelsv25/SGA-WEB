import type { Bimestre } from "./types";

export type MomentoDelAnio =
  | { tipo: "bimestre"; bimestre: Bimestre }
  /** Entre dos bimestres o antes del primero. */
  | { tipo: "receso"; siguiente: Bimestre }
  | { tipo: "concluido" };

/** Ubica una fecha "yyyy-MM-dd" en el calendario del año, según las fechas de sus bimestres. */
export function bimestreDelDia(bimestres: Bimestre[], hoy: string): MomentoDelAnio | null {
  if (bimestres.length === 0) return null;
  const ordenados = [...bimestres].sort((a, b) => a.numero - b.numero);
  const siguiente = ordenados.find((b) => b.fechaFin.slice(0, 10) >= hoy);
  if (!siguiente) return { tipo: "concluido" };
  return siguiente.fechaInicio.slice(0, 10) <= hoy
    ? { tipo: "bimestre", bimestre: siguiente }
    : { tipo: "receso", siguiente };
}

import type { GuardarPlanificacionPayload } from "../types";
import { separarVinetas, unaPorLinea } from "./formato";

/** Deja un elemento por viñeta; la descripción se queda con el primer criterio de su texto. */
export function normalizarListas(f: GuardarPlanificacionPayload): GuardarPlanificacionPayload {
  const pares = f.criterios?.flatMap((criterio, i) => {
    const partes = separarVinetas(criterio);
    // Un criterio vacío se conserva: es el que se está por escribir
    return (partes.length ? partes : [""]).map((c, k) => ({
      c,
      d: k === 0 ? (f.criteriosDescripcion?.[i] ?? "") : "",
    }));
  });
  return {
    ...f,
    criterios: pares?.map((x) => x.c),
    criteriosDescripcion: pares?.map((x) => x.d),
    acuerdos: f.acuerdos?.flatMap(separarVinetas),
    evidencia: f.evidencia && unaPorLinea(f.evidencia),
  };
}

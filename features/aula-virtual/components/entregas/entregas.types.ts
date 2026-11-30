import type { CalculoNotaIntentos, Entrega } from "../../types";

export interface EstudianteRoster {
  matriculaId: string;
  estudianteId: string;
  codigo: string;
  nombre: string;
  intentos: Entrega[];
  entrega: Entrega | null;
  notaConsolidada: number | null;
  estado: "calificada" | "entregada" | "devuelta" | "sin_entregar";
}

export const ETIQUETA_CALCULO_NOTA: Record<CalculoNotaIntentos, string> = {
  mas_alta: "La más alta",
  ultima: "La última",
  promedio: "Promedio",
};

export function calcularNotaConsolidada(
  intentos: Entrega[],
  regla?: CalculoNotaIntentos,
): number | null {
  const notas = intentos
    .map((i) => i.nota)
    .filter((n): n is number => typeof n === "number" && !Number.isNaN(n));
  if (notas.length === 0) return null;
  if (regla === "ultima") return notas[notas.length - 1];
  if (regla === "promedio") {
    return Number((notas.reduce((a, b) => a + b, 0) / notas.length).toFixed(2));
  }
  return Math.max(...notas);
}

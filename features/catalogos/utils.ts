import type { ValorCatalogo } from "./types";

export function etiquetaDe(valores: ValorCatalogo[], codigo: string | null | undefined): string {
  if (!codigo) return "";
  return valores.find((v) => v.codigo === codigo)?.nombre ?? codigo;
}

export function opcionesDe(valores: ValorCatalogo[], actual?: string | null) {
  return valores
    .filter((v) => v.disponible || v.codigo === actual)
    .map((v) => ({ value: v.codigo, label: v.nombre }));
}

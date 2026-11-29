"use client";

import { useCatalogo } from "../hooks";
import type { ClaveCatalogo } from "../types";

/** Nombre vigente de un código guardado; sirve también dentro de columnas de tabla. */
export function NombreDeCatalogo({
  clave,
  codigo,
}: {
  clave: ClaveCatalogo;
  codigo: string | null | undefined;
}) {
  const { etiqueta } = useCatalogo(clave);
  return <>{etiqueta(codigo)}</>;
}

import * as React from "react";
import type { ListFilterDef } from "@/components/common/list-toolbar/filters";
import { useCatalogo } from "./hooks";
import type { ClaveCatalogo } from "./types";

/** Llena un filtro de selección con los valores de una tabla del sistema (RF-026). */
export function useFiltrosConCatalogo(
  defs: readonly ListFilterDef[],
  key: string,
  clave: ClaveCatalogo,
  etiquetaTodos: string,
): readonly ListFilterDef[] {
  const { opcionesDeFiltro } = useCatalogo(clave);
  return React.useMemo(
    () =>
      defs.map((def) =>
        def.type === "select" && def.key === key
          ? { ...def, options: [{ label: etiquetaTodos, value: "all" }, ...opcionesDeFiltro] }
          : def,
      ),
    [defs, key, etiquetaTodos, opcionesDeFiltro],
  );
}

"use client";

import * as React from "react";
import { DataTable } from "@/components/common/data-table";
import { useSesionesSinSalida } from "../hooks";
import type { Sesion } from "../types";
import { getSalidasSinFirmaColumns } from "../views/columns/salidas-sin-firma-columns";
import { ModalSalidaReal } from "./modal-salida-real";

/** RF-011 V8: pendientes de salida real. No ocupa espacio si no hay o si el rol no la registra. */
export function SalidasSinFirma() {
  const { data } = useSesionesSinSalida();
  const [aRegistrar, setARegistrar] = React.useState<Sesion | null>(null);
  const columns = React.useMemo(() => getSalidasSinFirmaColumns(setARegistrar), []);

  if (!data?.length) return null;

  return (
    <section aria-labelledby="salidas-sin-firma" className="space-y-3">
      <div>
        <h2 id="salidas-sin-firma" className="text-sm font-semibold">
          Sesiones sin firma de salida ({data.length})
        </h2>
        <p className="text-muted-foreground text-xs">
          Cuentan como perdidas completas hasta que se registre la hora real de salida con su
          sustento.
        </p>
      </div>
      <DataTable
        columns={columns}
        data={data}
        conservarPagina
        caption="Sesiones que quedaron sin firma de salida"
      />
      <ModalSalidaReal
        sesion={aRegistrar}
        onOpenChange={(abierto) => !abierto && setARegistrar(null)}
      />
    </section>
  );
}

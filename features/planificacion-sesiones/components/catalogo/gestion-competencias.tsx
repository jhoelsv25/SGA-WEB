"use client";

import * as React from "react";
import { SelectOption } from "@/components/common/select";
import { useAreas, useCambiarCatalogoCurricular } from "../../hooks";
import type { CompetenciaCatalogo } from "../../types";
import { AltaElemento, BotonEstado, NombreElemento } from "./elementos-curriculares";

const TRANSVERSAL = "transversal";

export function AltaCompetencia() {
  const areas = useAreas();
  const cambiar = useCambiarCatalogoCurricular();
  const [area, setArea] = React.useState<string>(TRANSVERSAL);

  return (
    <div className="grid gap-2 sm:grid-cols-[16rem_1fr]">
      <SelectOption
        options={[
          { value: TRANSVERSAL, label: "Transversal" },
          ...(areas.data ?? []).map((a) => ({ value: a.codigo, label: a.nombre })),
        ]}
        value={area}
        onSelect={setArea}
      />
      <AltaElemento
        placeholder="Nueva competencia"
        maxLength={500}
        disabled={cambiar.isPending}
        onAgregar={(nombre, alGuardar) =>
          cambiar.mutate(
            {
              tipo: "competencia",
              nombre,
              areaCodigo: area === TRANSVERSAL ? undefined : area,
            },
            { onSuccess: alGuardar },
          )
        }
      />
    </div>
  );
}

/** Estado de la competencia elegida y sus capacidades. */
export function CapacidadesDeCompetencia({ competencia }: { competencia: CompetenciaCatalogo }) {
  const cambiar = useCambiarCatalogoCurricular();

  return (
    <section className="border-border/80 space-y-3 rounded-2xl border p-3 text-sm">
      <div className="flex items-start justify-between gap-3 font-semibold">
        <NombreElemento elemento={competencia} />
        <BotonEstado
          elemento={competencia}
          disabled={cambiar.isPending}
          onCambiar={(activo) =>
            cambiar.mutate({ tipo: "estado", nivel: "competencia", id: competencia.id, activo })
          }
        />
      </div>
      <ul className="space-y-2">
        {competencia.todasLasCapacidades.map((capacidad) => (
          <li key={capacidad.id} className="flex items-start justify-between gap-3">
            <NombreElemento elemento={capacidad} />
            <BotonEstado
              elemento={capacidad}
              disabled={cambiar.isPending}
              onCambiar={(activo) =>
                cambiar.mutate({ tipo: "estado", nivel: "capacidad", id: capacidad.id, activo })
              }
            />
          </li>
        ))}
      </ul>
      <AltaElemento
        placeholder="Nueva capacidad"
        maxLength={500}
        disabled={cambiar.isPending}
        onAgregar={(nombre, alGuardar) =>
          cambiar.mutate(
            { tipo: "capacidad", padreId: competencia.id, nombre },
            { onSuccess: alGuardar },
          )
        }
      />
    </section>
  );
}

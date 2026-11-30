"use client";

import * as React from "react";
import { PlusSignIcon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { PageState } from "@/components/common/page-state";
import { useRutaPermitida } from "@/components/layouts/sidebar/use-menu-secciones";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { NombreDeCatalogo } from "@/features/catalogos";
import { useApoderadosByEstudianteQuery } from "../../hooks/use-apoderados";
import type { Apoderado } from "../../types/apoderados.types";
import { CreateApoderadoModal } from "../modals/create-apoderado-modal";
import { DesvincularModal } from "../modals/desvincular-modal";
import { ElegirApoderadoModal } from "../modals/elegir-apoderado-modal";
import { VincularApoderadoModal } from "../modals/vincular-apoderado-modal";

type Paso =
  | { tipo: "buscar" }
  | { tipo: "registrar" }
  | { tipo: "vincular"; apoderado: Apoderado }
  | { tipo: "retirar"; apoderado: Apoderado };

/** Sección de la ficha del estudiante: sus apoderados, para agregarlos o retirarlos. */
export function ApoderadosDelEstudiante({
  estudianteId,
  estudianteNombre,
}: {
  estudianteId: string;
  estudianteNombre: string;
}) {
  const consulta = useApoderadosByEstudianteQuery(estudianteId);
  // La API deja vincular a quien tiene la opción de apoderados
  const puedeEditar = useRutaPermitida("/admin/apoderados");
  const [paso, setPaso] = React.useState<Paso | null>(null);
  const apoderados = consulta.data ?? [];
  const cerrar = (abierto: boolean) => !abierto && setPaso(null);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HugeiconsIcon icon={UserGroupIcon} className="text-primary size-4" />
          <h2 className="text-foreground text-sm font-semibold tracking-tight">Apoderados</h2>
        </div>
        {puedeEditar && (
          <Button size="sm" onClick={() => setPaso({ tipo: "buscar" })} className="gap-1.5 text-xs">
            <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
            Agregar apoderado
          </Button>
        )}
      </div>

      <PageState
        isLoading={consulta.isLoading}
        isError={consulta.isError}
        error={consulta.error}
        onRetry={() => void consulta.refetch()}
        errorTitle="No se pudieron cargar los apoderados"
        loading={<Skeleton className="h-14 w-full rounded-xl" />}
      >
        {apoderados.length === 0 ? (
          <p className="text-muted-foreground text-sm italic">Sin apoderados vinculados.</p>
        ) : (
          <ul className="divide-border/60 border-border/60 divide-y rounded-xl border">
            {apoderados.map((a) => {
              const vinculo = a.estudiantes?.find((e) => e.estudianteId === estudianteId);
              return (
                <li key={a.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-foreground flex flex-wrap items-center gap-2 text-sm font-medium">
                      {a.persona.nombreCompleto}
                      {vinculo?.esPrincipal && <Badge variant="outline">Principal</Badge>}
                    </p>
                    <p className="text-muted-foreground flex flex-wrap items-center gap-x-1.5 text-xs">
                      {vinculo && (
                        <NombreDeCatalogo clave="parentesco" codigo={vinculo.parentesco} />
                      )}
                      <span>
                        · {a.persona.tipoDocumento.toUpperCase()}: {a.persona.numeroDocumento}
                      </span>
                      {a.persona.celular && <span>· Cel. {a.persona.celular}</span>}
                    </p>
                  </div>
                  {puedeEditar && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPaso({ tipo: "retirar", apoderado: a })}
                    >
                      Quitar
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </PageState>

      {paso?.tipo === "buscar" && (
        <ElegirApoderadoModal
          open
          onOpenChange={cerrar}
          estudianteNombre={estudianteNombre}
          yaVinculados={apoderados.map((a) => a.id)}
          onElegir={(apoderado) => setPaso({ tipo: "vincular", apoderado })}
          onRegistrar={() => setPaso({ tipo: "registrar" })}
        />
      )}
      {paso?.tipo === "registrar" && (
        <CreateApoderadoModal
          open
          onOpenChange={cerrar}
          estudianteId={estudianteId}
          estudianteNombre={estudianteNombre}
        />
      )}
      {paso?.tipo === "vincular" && (
        <VincularApoderadoModal
          open
          onOpenChange={cerrar}
          estudianteId={estudianteId}
          estudianteNombre={estudianteNombre}
          apoderado={paso.apoderado}
        />
      )}
      {paso?.tipo === "retirar" && (
        <DesvincularModal
          open
          onOpenChange={cerrar}
          estudianteId={estudianteId}
          estudianteNombre={estudianteNombre}
          apoderadoId={paso.apoderado.id}
          apoderadoNombre={paso.apoderado.persona.nombreCompleto}
        />
      )}
    </section>
  );
}

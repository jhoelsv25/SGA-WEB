"use client";

import { PageState } from "@/components/common/page-state";
import { useCambiarCatalogoCurricular, useEnfoques } from "../../hooks";
import { AltaElemento, BotonEstado, NombreElemento } from "./elementos-curriculares";

export function GestionEnfoques() {
  const enfoques = useEnfoques();
  const cambiar = useCambiarCatalogoCurricular();

  return (
    <section className="space-y-3" aria-labelledby="catalogo-enfoques">
      <h2 id="catalogo-enfoques" className="text-base font-bold">
        Enfoques transversales y valores
      </h2>
      <PageState
        isLoading={enfoques.isLoading}
        isError={enfoques.isError}
        error={enfoques.error}
        onRetry={() => void enfoques.refetch()}
      >
        <div className="grid gap-3 lg:grid-cols-2">
          {enfoques.data?.map((enfoque) => (
            <div
              key={enfoque.id}
              className="border-border/80 space-y-3 rounded-2xl border p-3 text-sm"
            >
              <div className="flex items-start justify-between gap-3 font-semibold">
                <NombreElemento elemento={enfoque} />
                <BotonEstado
                  elemento={enfoque}
                  disabled={cambiar.isPending}
                  onCambiar={(activo) =>
                    cambiar.mutate({ tipo: "estado", nivel: "enfoque", id: enfoque.id, activo })
                  }
                />
              </div>
              <ul className="space-y-2">
                {enfoque.valores.map((valor) => (
                  <li key={valor.id} className="flex items-start justify-between gap-3">
                    <NombreElemento elemento={valor} />
                    <BotonEstado
                      elemento={valor}
                      disabled={cambiar.isPending}
                      onCambiar={(activo) =>
                        cambiar.mutate({ tipo: "estado", nivel: "valor", id: valor.id, activo })
                      }
                    />
                  </li>
                ))}
              </ul>
              <AltaElemento
                placeholder={`Nuevo valor de ${enfoque.nombre}`}
                disabled={cambiar.isPending}
                onAgregar={(nombre, alGuardar) =>
                  cambiar.mutate(
                    { tipo: "valor", padreId: enfoque.id, nombre },
                    { onSuccess: alGuardar },
                  )
                }
              />
            </div>
          ))}
        </div>
      </PageState>
      <AltaElemento
        placeholder="Nuevo enfoque transversal"
        disabled={cambiar.isPending}
        onAgregar={(nombre, alGuardar) =>
          cambiar.mutate({ tipo: "enfoque", nombre }, { onSuccess: alGuardar })
        }
      />
    </section>
  );
}

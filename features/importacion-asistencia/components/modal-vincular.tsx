"use client";

import * as React from "react";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBuscarPersonasImportacion, useVincular } from "../hooks";
import type { EmpleadoImportado } from "../types";

/** Vincula un código del reloj con una persona (o lo ignora). Se recuerda guardándolo en la persona. */
export function ModalVincular({
  importacionId,
  empleado,
  onOpenChange,
}: {
  importacionId: string;
  empleado: EmpleadoImportado;
  onOpenChange: (abierto: boolean) => void;
}) {
  const [termino, setTermino] = React.useState(empleado.nombreReloj);
  const [busqueda, setBusqueda] = React.useState(
    empleado.nombreReloj.length >= 3 ? empleado.nombreReloj : "",
  );
  const { data = [], isFetching } = useBuscarPersonasImportacion(busqueda);
  const vincular = useVincular(importacionId);
  const cerrar = () => onOpenChange(false);

  return (
    <Modal
      open
      onOpenChange={onOpenChange}
      size="lg"
      title={`Vincular código ${empleado.codigo}`}
      description={`Nombre en el reloj: ${empleado.nombreReloj || "(sin nombre)"}. Al elegir, el código queda guardado en la persona y se reconoce en los próximos meses.`}
    >
      <div className="space-y-4">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setBusqueda(termino.trim());
          }}
        >
          <Input
            value={termino}
            onChange={(e) => setTermino(e.target.value)}
            placeholder="DNI o nombre"
          />
          <Button type="submit" variant="outline">
            Buscar
          </Button>
        </form>
        <ul className="max-h-64 space-y-1 overflow-auto">
          {isFetching && <Spinner className="mx-auto size-5" />}
          {!isFetching && busqueda.length >= 3 && data.length === 0 && (
            <li className="text-muted-foreground py-3 text-center text-sm">
              No se encontraron personas.
            </li>
          )}
          {data.map((p) => (
            <li key={p.personaId}>
              <button
                type="button"
                disabled={vincular.isPending}
                onClick={() =>
                  vincular.mutate(
                    { codigo: empleado.codigo, personaId: p.personaId, guardarEnPersona: true },
                    { onSuccess: cerrar },
                  )
                }
                className="hover:bg-muted w-full rounded-lg px-3 py-2 text-left"
              >
                <p className="font-semibold">{p.nombreCompleto}</p>
                <p className="text-muted-foreground text-xs">
                  {p.documento} · {p.grupos.join(", ")}
                </p>
              </button>
            </li>
          ))}
        </ul>
        <div className="flex justify-between gap-2.5 border-t pt-3">
          <Button
            type="button"
            variant="outline"
            disabled={vincular.isPending}
            onClick={() =>
              vincular.mutate({ codigo: empleado.codigo, personaId: null }, { onSuccess: cerrar })
            }
          >
            Ignorar este código
          </Button>
          <Button type="button" variant="outline" onClick={cerrar}>
            Cancelar
          </Button>
        </div>
      </div>
    </Modal>
  );
}

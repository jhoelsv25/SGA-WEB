"use client";

import * as React from "react";
import { Modal } from "@/components/common/modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NombreDeCatalogo } from "@/features/catalogos";
import { useEstudiantesQuery } from "@/features/estudiantes/hooks/use-estudiantes";
import { useApoderadoQuery } from "../../hooks/use-apoderados";
import type { Apoderado, EstudianteVinculado } from "../../types/apoderados.types";
import { BuscadorFicha, ResultadosFicha } from "../vinculos/buscador-ficha";
import { DesvincularModal } from "./desvincular-modal";
import { VincularApoderadoModal } from "./vincular-apoderado-modal";

interface Elegido {
  id: string;
  nombre: string;
}

function Resultados({
  texto,
  yaVinculados,
  onElegir,
}: {
  texto: string;
  yaVinculados: string[];
  onElegir: (estudiante: Elegido) => void;
}) {
  const consulta = useEstudiantesQuery({ search: texto, limit: 10 });
  const lista = consulta.data?.data ?? [];
  return (
    <ResultadosFicha
      buscando={consulta.isFetching}
      error={consulta.error}
      fichas={lista.map((e) => ({
        id: e.id,
        nombre: e.persona.nombreCompleto,
        detalle: `SIAGIE ${e.codigo}`,
        vinculado: yaVinculados.includes(e.id),
      }))}
      onElegir={(id) => {
        const elegido = lista.find((e) => e.id === id);
        if (elegido) onElegir({ id, nombre: elegido.persona.nombreCompleto });
      }}
    />
  );
}

/** Desde apoderados: los hijos y estudiantes a su cargo, para agregarlos o retirarlos. */
export function EstudiantesDelApoderadoModal({
  apoderado: inicial,
  open,
  onOpenChange,
}: {
  apoderado: Apoderado;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  // La fila de la tabla queda vieja al vincular: se vuelve a leer la ficha
  const apoderado = useApoderadoQuery(open ? inicial.id : undefined).data ?? inicial;
  const [porVincular, setPorVincular] = React.useState<Elegido | null>(null);
  const [porRetirar, setPorRetirar] = React.useState<EstudianteVinculado | null>(null);
  const estudiantes = apoderado.estudiantes ?? [];
  const nombre = apoderado.persona.nombreCompleto;

  return (
    <>
      <Modal
        open={open && !porVincular && !porRetirar}
        onOpenChange={onOpenChange}
        title="Hijos y estudiantes a cargo"
        description={nombre}
        className="max-w-lg"
      >
        <div className="space-y-5">
          {estudiantes.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              Todavía no tiene estudiantes vinculados.
            </p>
          ) : (
            <ul className="divide-border/60 border-border/60 divide-y rounded-xl border">
              {estudiantes.map((e) => (
                <li
                  key={e.estudianteId}
                  className="flex items-center justify-between gap-3 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="text-foreground truncate text-sm font-medium">
                      {e.nombreCompleto}
                    </p>
                    <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                      <NombreDeCatalogo clave="parentesco" codigo={e.parentesco} />
                      {e.esPrincipal && <Badge variant="outline">Principal</Badge>}
                    </p>
                  </div>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setPorRetirar(e)}>
                    Quitar
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <div className="space-y-2">
            <p className="text-sm font-semibold">Agregar hijo o estudiante a cargo</p>
            <BuscadorFicha etiqueta="Nombre, documento o código del estudiante">
              {(texto) => (
                <Resultados
                  texto={texto}
                  yaVinculados={estudiantes.map((e) => e.estudianteId)}
                  onElegir={setPorVincular}
                />
              )}
            </BuscadorFicha>
          </div>
        </div>
      </Modal>

      {porVincular && (
        <VincularApoderadoModal
          estudianteId={porVincular.id}
          estudianteNombre={porVincular.nombre}
          apoderado={apoderado}
          open
          onOpenChange={(abierto) => !abierto && setPorVincular(null)}
        />
      )}
      {porRetirar && (
        <DesvincularModal
          estudianteId={porRetirar.estudianteId}
          estudianteNombre={porRetirar.nombreCompleto}
          apoderadoId={apoderado.id}
          apoderadoNombre={nombre}
          open
          onOpenChange={(abierto) => !abierto && setPorRetirar(null)}
        />
      )}
    </>
  );
}

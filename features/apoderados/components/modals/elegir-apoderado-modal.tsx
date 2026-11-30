"use client";

import { Modal } from "@/components/common/modal";
import { Button } from "@/components/ui/button";
import { useApoderadosQuery } from "../../hooks/use-apoderados";
import type { Apoderado } from "../../types/apoderados.types";
import { BuscadorFicha, ResultadosFicha } from "../vinculos/buscador-ficha";

function Resultados({
  texto,
  yaVinculados,
  onElegir,
}: {
  texto: string;
  yaVinculados: string[];
  onElegir: (apoderado: Apoderado) => void;
}) {
  const consulta = useApoderadosQuery({ search: texto, limit: 10 });
  const lista = consulta.data?.data ?? [];
  return (
    <ResultadosFicha
      buscando={consulta.isFetching}
      error={consulta.error}
      fichas={lista.map((a) => ({
        id: a.id,
        nombre: a.persona.nombreCompleto,
        detalle: `${a.persona.tipoDocumento.toUpperCase()}: ${a.persona.numeroDocumento}`,
        vinculado: yaVinculados.includes(a.id),
      }))}
      onElegir={(id) => {
        const elegido = lista.find((a) => a.id === id);
        if (elegido) onElegir(elegido);
      }}
    />
  );
}

/** Desde la ficha del estudiante: busca un apoderado del padrón o manda registrar uno nuevo. */
export function ElegirApoderadoModal({
  open,
  onOpenChange,
  estudianteNombre,
  yaVinculados,
  onElegir,
  onRegistrar,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  estudianteNombre: string;
  yaVinculados: string[];
  onElegir: (apoderado: Apoderado) => void;
  onRegistrar: () => void;
}) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Agregar apoderado"
      description={`Busque al apoderado de ${estudianteNombre}.`}
      className="max-w-lg"
    >
      <div className="space-y-4">
        <BuscadorFicha etiqueta="Nombre o documento del apoderado">
          {(texto) => <Resultados texto={texto} yaVinculados={yaVinculados} onElegir={onElegir} />}
        </BuscadorFicha>
        <div className="border-border/60 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <p className="text-muted-foreground text-xs">¿Todavía no está registrado?</p>
          <Button type="button" size="sm" onClick={onRegistrar}>
            Registrar apoderado nuevo
          </Button>
        </div>
      </div>
    </Modal>
  );
}

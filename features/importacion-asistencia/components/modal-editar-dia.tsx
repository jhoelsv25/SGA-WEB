"use client";

import * as React from "react";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCorregirMarcas } from "../hooks";
import type { DiaImportado, EmpleadoImportado } from "../types";

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Corrige las horas de un día antes de confirmar: se escriben todas, separadas por espacio. */
export function ModalEditarDia({
  importacionId,
  empleado,
  dia,
  onOpenChange,
}: {
  importacionId: string;
  empleado: EmpleadoImportado;
  dia: DiaImportado;
  onOpenChange: (abierto: boolean) => void;
}) {
  const [texto, setTexto] = React.useState(dia.marcas.join(" "));
  const corregir = useCorregirMarcas(importacionId);
  const horas = texto.split(/[\s,]+/).filter(Boolean);
  const valido = horas.every((h) => HORA.test(h));

  const guardar = (evento: React.FormEvent) => {
    evento.preventDefault();
    if (!valido) return;
    corregir.mutate(
      { codigo: empleado.codigo, fecha: dia.fecha, marcas: horas },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  return (
    <Modal
      open
      onOpenChange={onOpenChange}
      size="md"
      title="Corregir marcas del día"
      description={`${empleado.persona?.nombre ?? empleado.nombreReloj} · ${dia.fecha.split("-").reverse().join("/")}`}
    >
      <form onSubmit={guardar} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="marcas-dia">Horas marcadas (HH:mm, separadas por espacio)</Label>
          <Input
            id="marcas-dia"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="07:55 15:30"
            aria-invalid={!valido}
          />
          {!valido && (
            <p className="text-destructive text-xs">Cada hora debe tener el formato HH:mm.</p>
          )}
          <p className="text-muted-foreground text-xs">
            La primera es la entrada y la última la salida. Vacío borra las marcas del día.
            {dia.entradaEsperada && ` Debía entrar a las ${dia.entradaEsperada}.`}
          </p>
        </div>
        <div className="flex justify-end gap-2.5">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="submit" disabled={!valido || corregir.isPending}>
            {corregir.isPending && <Spinner className="size-4" />}
            Guardar
          </Button>
        </div>
      </form>
    </Modal>
  );
}

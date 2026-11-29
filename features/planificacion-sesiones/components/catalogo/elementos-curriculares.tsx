"use client";

import * as React from "react";
import { useConfirmarBaja } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ElementoCurricular } from "../../types";

export function BotonEstado({
  elemento,
  disabled,
  onCambiar,
}: {
  elemento: ElementoCurricular;
  disabled: boolean;
  onCambiar: (activo: boolean) => void;
}) {
  const accion = elemento.activo ? "Dar de baja" : "Activar";
  const { pedirBaja, dialogoBaja } = useConfirmarBaja();
  const alternar = () => {
    if (!elemento.activo) return onCambiar(true);
    pedirBaja({
      titulo: `¿Dar de baja «${elemento.nombre}»?`,
      detalle:
        "Dejará de ofrecerse en la planificación. Las sesiones ya planificadas conservan su texto y puede activarlo después.",
      confirmar: () => onCambiar(false),
    });
  };
  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={disabled}
        aria-label={`${accion} ${elemento.nombre}`}
        onClick={alternar}
      >
        {accion}
      </Button>
      {dialogoBaja}
    </>
  );
}

export function NombreElemento({ elemento }: { elemento: ElementoCurricular }) {
  return (
    <span className={elemento.activo ? undefined : "text-muted-foreground"}>
      {elemento.nombre}
      {!elemento.activo && " (de baja)"}
    </span>
  );
}

export function AltaElemento({
  placeholder,
  maxLength = 150,
  disabled,
  onAgregar,
}: {
  placeholder: string;
  maxLength?: number;
  disabled: boolean;
  /** Llama a `alGuardar` solo si el servidor aceptó el nombre. */
  onAgregar: (nombre: string, alGuardar: () => void) => void;
}) {
  const [nombre, setNombre] = React.useState("");
  const enviar = (evento: React.FormEvent) => {
    evento.preventDefault();
    if (nombre.trim()) onAgregar(nombre.trim(), () => setNombre(""));
  };
  return (
    <form onSubmit={enviar} className="flex gap-2">
      <Input
        value={nombre}
        maxLength={maxLength}
        aria-label={placeholder}
        placeholder={placeholder}
        onChange={(e) => setNombre(e.target.value)}
      />
      <Button type="submit" disabled={disabled || !nombre.trim()}>
        Agregar
      </Button>
    </form>
  );
}

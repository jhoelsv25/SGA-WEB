"use client";

import * as React from "react";
import { Key01Icon } from "@hugeicons/core-free-icons";
import { CopyButton } from "@/components/common/copy-button";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAsignarClave } from "../hooks";

interface ClaveMarcadoModalProps {
  personaId: string;
  nombreCompleto: string;
  codigoActual: string | null;
  onOpenChange: (abierto: boolean) => void;
}

/** RF-007 V9: Soporte TI asigna o cambia la clave; la verificación se ve una sola vez. */
export function ClaveMarcadoModal({
  personaId,
  nombreCompleto,
  codigoActual,
  onOpenChange,
}: ClaveMarcadoModalProps) {
  const [codigo, setCodigo] = React.useState("");
  const [verificacion, setVerificacion] = React.useState("");
  const asignar = useAsignarClave(personaId);
  const clave = asignar.data;

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    asignar.mutate({
      codigo: codigo || undefined,
      verificacion: verificacion || undefined,
    });
  };

  return (
    <Modal
      open
      onOpenChange={onOpenChange}
      title="Código de marcado"
      description={nombreCompleto}
      icon={Key01Icon}
      size="sm"
    >
      {clave ? (
        <div className="space-y-4 text-sm">
          <p className="text-muted-foreground">
            La verificación se muestra una sola vez. Entréguela solo a la persona.
          </p>
          <dl className="border-border/60 bg-muted/30 grid grid-cols-2 gap-2 rounded-xl border p-4">
            <dt>Código</dt>
            <dd className="font-mono text-lg font-bold">{clave.codigo}</dd>
            <dt>Verificación</dt>
            <dd className="font-mono text-lg font-bold">{clave.verificacion}</dd>
          </dl>
          <div className="flex justify-end gap-2">
            <CopyButton
              value={`Código: ${clave.codigo}\nVerificación: ${clave.verificacion}`}
              label="Copiar"
              showToast
            />
            <Button type="button" onClick={() => onOpenChange(false)} className="min-h-10">
              Listo
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={guardar} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="codigo-marcado">Código (3 o 4 cifras)</Label>
            <Input
              id="codigo-marcado"
              inputMode="numeric"
              maxLength={4}
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))}
              placeholder={codigoActual ? `Se conserva ${codigoActual}` : "Lo genera el sistema"}
              autoComplete="off"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="verificacion-marcado">Verificación (1 o 2 caracteres)</Label>
            <Input
              id="verificacion-marcado"
              maxLength={2}
              value={verificacion}
              onChange={(e) => setVerificacion(e.target.value.replace(/\s/g, ""))}
              placeholder="La genera el sistema"
              autoComplete="off"
            />
          </div>
          <p className="text-muted-foreground text-xs">
            La cantidad de cifras y caracteres es la configurada en «Variables y reglas».
          </p>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={asignar.isPending}
              className="min-h-10"
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={asignar.isPending} className="min-h-10">
              {asignar.isPending && <Spinner className="size-4" />}
              {codigoActual ? "Cambiar" : "Asignar"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

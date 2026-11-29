"use client";

import * as React from "react";
import { SignatureIcon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/formatters/date";
import { useRegistrarSalidaReal } from "../hooks";
import type { Sesion } from "../types";

function Formulario({ sesion, onCerrar }: { sesion: Sesion; onCerrar: () => void }) {
  const registrar = useRegistrarSalidaReal();
  const [hora, setHora] = React.useState("");
  const [sustento, setSustento] = React.useState("");
  const completo = Boolean(hora) && Boolean(sustento.trim());

  const enviar = (evento: React.FormEvent) => {
    evento.preventDefault();
    if (!completo) return;
    registrar.mutate({ id: sesion.id, hora, sustento }, { onSuccess: onCerrar });
  };

  return (
    <form onSubmit={enviar} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="hora-salida-real">Hora de salida *</Label>
        <Input
          id="hora-salida-real"
          type="time"
          min={sesion.horaIngreso ?? undefined}
          value={hora}
          onChange={(e) => setHora(e.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="sustento-salida-real">Sustento *</Label>
        <Textarea
          id="sustento-salida-real"
          rows={3}
          maxLength={400}
          placeholder="Ej. El auxiliar confirma que salió al terminar la clase"
          value={sustento}
          onChange={(e) => setSustento(e.target.value)}
        />
      </div>
      <div className="flex justify-end gap-2.5 pt-2">
        <Button type="button" variant="outline" className="min-h-10" onClick={onCerrar}>
          Cancelar
        </Button>
        <Button type="submit" disabled={!completo || registrar.isPending} className="min-h-10">
          {registrar.isPending && <Spinner className="size-4" />}
          Registrar salida
        </Button>
      </div>
    </form>
  );
}

export function ModalSalidaReal({
  sesion,
  onOpenChange,
}: {
  sesion: Sesion | null;
  onOpenChange: (abierto: boolean) => void;
}) {
  return (
    <Modal
      open={Boolean(sesion)}
      onOpenChange={onOpenChange}
      title="Registrar la salida real"
      description={
        sesion
          ? `${sesion.docenteNombre} · ${sesion.cursoNombre} · ${formatDate(sesion.fecha)} ${sesion.horaInicio}–${sesion.horaFin}. Ingresó a las ${sesion.horaIngreso}. Con la hora se recalculan los minutos perdidos y queda en la bitácora.`
          : undefined
      }
      icon={SignatureIcon}
      size="md"
    >
      {sesion && (
        <Formulario key={sesion.id} sesion={sesion} onCerrar={() => onOpenChange(false)} />
      )}
    </Modal>
  );
}

"use client";

import * as React from "react";
import { SquareLock02Icon } from "@hugeicons/core-free-icons";
import { DatePicker } from "@/components/common/date-picker";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { BimestreCerrado } from "./api";
import { useAutorizarBimestre } from "./hooks";

const aIso = (fecha: Date) =>
  [
    fecha.getFullYear(),
    String(fecha.getMonth() + 1).padStart(2, "0"),
    String(fecha.getDate()).padStart(2, "0"),
  ].join("-");

/** Se monta al abrirse: cada apertura empieza en blanco. */
export function AutorizarModal({
  bimestre,
  onCerrar,
}: {
  bimestre: BimestreCerrado;
  onCerrar: () => void;
}) {
  const autorizar = useAutorizarBimestre(onCerrar);
  const [motivo, setMotivo] = React.useState("");
  const [hasta, setHasta] = React.useState<Date | undefined>();
  const incompleto = !motivo.trim() || !hasta;

  const enviar = (evento: React.FormEvent) => {
    evento.preventDefault();
    if (!motivo.trim() || !hasta) return;
    autorizar.mutate({ periodoId: bimestre.periodoId, motivo, vigenteHasta: aIso(hasta) });
  };

  return (
    <Modal
      open
      onOpenChange={(abierto) => !abierto && onCerrar()}
      title={`Autorizar cambios en ${bimestre.nombre} ${bimestre.anio}`}
      description="Hasta la fecha indicada, cada usuario podrá modificar en ese bimestre lo que su rol ya permite. Quedará en la bitácora."
      icon={SquareLock02Icon}
      size="md"
    >
      <form onSubmit={enviar} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="motivo">Motivo *</Label>
          <Textarea
            id="motivo"
            rows={3}
            maxLength={500}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Último día permitido *</Label>
          <DatePicker date={hasta} onSelect={setHasta} className="w-full" />
        </div>
        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" onClick={onCerrar} disabled={autorizar.isPending}>
            Cancelar
          </Button>
          <Button type="submit" disabled={incompleto || autorizar.isPending} className="gap-1.5">
            {autorizar.isPending && <Spinner className="size-3.5" />}
            Autorizar
          </Button>
        </div>
      </form>
    </Modal>
  );
}

"use client";

import * as React from "react";
import { Task01Icon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/modal";
import { SelectOption } from "@/components/common/select";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useGuardarPendienteMutation } from "../hooks";
import { ESTADOS_PENDIENTE, type EstadoPendiente, type PendienteProyecto } from "../types";

interface Props {
  pendiente: PendienteProyecto | null;
  onCerrar: () => void;
}

/** Se monta al abrirse: así cada apertura parte de los datos del pendiente elegido. */
export function PendienteModal({ pendiente, onCerrar }: Props) {
  const guardar = useGuardarPendienteMutation(onCerrar);
  const [codigo, setCodigo] = React.useState(pendiente?.codigo ?? "");
  const [titulo, setTitulo] = React.useState(pendiente?.titulo ?? "");
  const [detalle, setDetalle] = React.useState(pendiente?.detalle ?? "");
  const [responsable, setResponsable] = React.useState(pendiente?.responsable ?? "");
  const [estado, setEstado] = React.useState<EstadoPendiente>(pendiente?.estado ?? "pendiente");
  const [respuesta, setRespuesta] = React.useState(pendiente?.respuesta ?? "");

  const cierra = estado === "resuelto" || estado === "descartado";
  const incompleto = !titulo.trim() || !responsable.trim() || (cierra && !respuesta.trim());

  const enviar = (evento: React.FormEvent) => {
    evento.preventDefault();
    if (incompleto) return;
    guardar.mutate({
      id: pendiente?.id,
      input: pendiente
        ? { titulo, detalle, responsable, estado, respuesta: respuesta || undefined }
        : { codigo: codigo || undefined, titulo, detalle, responsable },
    });
  };

  return (
    <Modal
      open
      onOpenChange={(abierto) => !abierto && onCerrar()}
      title={pendiente ? "Editar pendiente" : "Nuevo pendiente"}
      description="Anota lo que falta decidir o probar y de quién depende."
      icon={Task01Icon}
      size="lg"
    >
      <form onSubmit={enviar} className="space-y-4">
        {!pendiente && (
          <div className="space-y-1.5">
            <Label htmlFor="codigo">Código (opcional)</Label>
            <Input
              id="codigo"
              maxLength={20}
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
            />
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="titulo">Qué falta *</Label>
          <Input
            id="titulo"
            maxLength={200}
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="responsable">De quién depende *</Label>
          <Input
            id="responsable"
            maxLength={100}
            placeholder="Ej. Dirección"
            value={responsable}
            onChange={(e) => setResponsable(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="detalle">Detalle</Label>
          <Textarea
            id="detalle"
            rows={3}
            maxLength={2000}
            value={detalle}
            onChange={(e) => setDetalle(e.target.value)}
          />
        </div>
        {pendiente && (
          <>
            <div className="space-y-1.5">
              <Label>Estado</Label>
              <SelectOption<EstadoPendiente>
                options={ESTADOS_PENDIENTE.map(({ value, label }) => ({ value, label }))}
                value={estado}
                onSelect={setEstado}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="respuesta">Respuesta o motivo {cierra && "*"}</Label>
              <Textarea
                id="respuesta"
                rows={3}
                maxLength={2000}
                value={respuesta}
                onChange={(e) => setRespuesta(e.target.value)}
              />
            </div>
          </>
        )}
        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" onClick={onCerrar} disabled={guardar.isPending}>
            Cancelar
          </Button>
          <Button type="submit" disabled={incompleto || guardar.isPending} className="gap-1.5">
            {guardar.isPending && <Spinner className="size-3.5" />}
            Guardar
          </Button>
        </div>
      </form>
    </Modal>
  );
}

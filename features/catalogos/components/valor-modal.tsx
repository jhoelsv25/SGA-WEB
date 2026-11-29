"use client";

import * as React from "react";
import { ListViewIcon } from "@hugeicons/core-free-icons";
import { format, parseISO } from "date-fns";
import { DatePicker } from "@/components/common/date-picker";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGuardarValorMutation } from "../hooks";
import type { TablaSistema, ValorCatalogo } from "../types";

const VIGENCIA_INVERTIDA = "La fecha «hasta» debe ser igual o posterior a la fecha «desde».";

interface Props {
  slug: string;
  tabla: TablaSistema;
  valor: ValorCatalogo | null;
  onCerrar: () => void;
}

function CampoVigencia({
  etiqueta,
  fecha,
  onCambiar,
}: {
  etiqueta: string;
  fecha: string;
  onCambiar: (fecha: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{etiqueta}</Label>
      <DatePicker
        date={fecha ? parseISO(fecha) : undefined}
        onSelect={(d) => onCambiar(d ? format(d, "yyyy-MM-dd") : "")}
        dateFormat="dd/MM/yyyy"
        placeholder="Sin límite"
        captionLayout="label"
        className="w-full"
      />
    </div>
  );
}

/** Se monta al abrirse: así cada apertura parte de los datos del valor elegido. */
export function ValorModal({ slug, tabla, valor, onCerrar }: Props) {
  const guardar = useGuardarValorMutation(slug, onCerrar);
  const [nombre, setNombre] = React.useState(valor?.nombre ?? "");
  const [orden, setOrden] = React.useState(valor ? String(valor.orden) : "");
  const [desde, setDesde] = React.useState(valor?.vigenteDesde ?? "");
  const [hasta, setHasta] = React.useState(valor?.vigenteHasta ?? "");
  const [suspendeClases, setSuspendeClases] = React.useState(valor?.suspendeClases ?? false);

  const invertida = Boolean(desde && hasta && hasta < desde);
  const incompleto = !nombre.trim() || invertida;

  const enviar = (evento: React.FormEvent) => {
    evento.preventDefault();
    if (incompleto) return;
    guardar.mutate({
      id: valor?.id,
      input: {
        nombre: nombre.trim(),
        orden: orden === "" ? undefined : Number(orden),
        // Al crear no se envían las fechas vacías; al editar, `null` las quita
        vigenteDesde: desde || (valor ? null : undefined),
        vigenteHasta: hasta || (valor ? null : undefined),
        suspendeClases: tabla.conSuspension ? suspendeClases : undefined,
      },
    });
  };

  return (
    <Modal
      open
      onOpenChange={(abierto) => !abierto && onCerrar()}
      title={valor ? "Editar valor" : "Nuevo valor"}
      description={tabla.nombre}
      icon={ListViewIcon}
      size="lg"
    >
      <form onSubmit={enviar} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="nombre">Nombre *</Label>
          <Input
            id="nombre"
            maxLength={150}
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="orden">Orden</Label>
          <Input
            id="orden"
            type="number"
            min={0}
            max={999}
            placeholder="Al final"
            value={orden}
            onChange={(e) => setOrden(e.target.value)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <CampoVigencia etiqueta="Vigente desde" fecha={desde} onCambiar={setDesde} />
          <CampoVigencia etiqueta="Vigente hasta" fecha={hasta} onCambiar={setHasta} />
        </div>
        {invertida && <p className="text-destructive text-xs font-medium">{VIGENCIA_INVERTIDA}</p>}
        {tabla.conSuspension && (
          <div className="flex items-center gap-2">
            <Checkbox
              id="suspende-clases"
              checked={suspendeClases}
              onCheckedChange={(marcado) => setSuspendeClases(marcado === true)}
            />
            <Label htmlFor="suspende-clases">Suspende clases por defecto</Label>
          </div>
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

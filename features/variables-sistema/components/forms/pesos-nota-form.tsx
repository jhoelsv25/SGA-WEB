"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/common/spinner";
import { PESOS_NOTA, PREFIJO_PESO_NOTA } from "../../consts";
import type { PesosNotaPayload, TipoPesoNota, VariableSistema } from "../../types";

interface PesosNotaFormProps {
  variables: VariableSistema[];
  onSubmit: (payload: PesosNotaPayload) => Promise<void>;
  isLoading?: boolean;
  onCancel: () => void;
}

export function PesosNotaForm({
  variables,
  onSubmit,
  isLoading = false,
  onCancel,
}: PesosNotaFormProps) {
  const [pesos, setPesos] = React.useState(
    () =>
      Object.fromEntries(
        PESOS_NOTA.map(({ tipo }) => [
          tipo,
          variables.find((v) => v.codigo === `${PREFIJO_PESO_NOTA}${tipo}`)?.valor ?? "0",
        ]),
      ) as Record<TipoPesoNota, string>,
  );
  const [motivo, setMotivo] = React.useState("");

  const numeros = PESOS_NOTA.map(({ tipo }) =>
    pesos[tipo].trim() === "" ? Number.NaN : Number(pesos[tipo]),
  );
  const dentroDeRango = numeros.every((n) => n >= 0 && n <= 100);
  const suma = numeros.reduce((total, n) => total + (Number.isFinite(n) ? n : 0), 0);
  const sumaCorrecta = Math.abs(suma - 100) < 0.001;
  const valido = dentroDeRango && sumaCorrecta && motivo.trim().length > 0;

  const handleSubmit = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (!valido) return;
    await onSubmit({
      examen: Number(pesos.examen),
      cuestionario: Number(pesos.cuestionario),
      trabajo: Number(pesos.trabajo),
      proyecto: Number(pesos.proyecto),
      motivoCambio: motivo.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid grid-cols-2 gap-3">
        {PESOS_NOTA.map(({ tipo, etiqueta }) => (
          <div key={tipo} className="space-y-1.5">
            <Label htmlFor={`peso-${tipo}`} className="text-sm font-medium">
              {etiqueta} (%)
            </Label>
            <Input
              id={`peso-${tipo}`}
              type="number"
              min={0}
              max={100}
              step="any"
              value={pesos[tipo]}
              disabled={isLoading}
              onChange={(e) => setPesos((previos) => ({ ...previos, [tipo]: e.target.value }))}
            />
          </div>
        ))}
      </div>

      <p
        role="status"
        className={`text-xs font-medium ${sumaCorrecta && dentroDeRango ? "text-muted-foreground" : "text-destructive"}`}
      >
        Suma: {suma} %.{" "}
        {!dentroDeRango
          ? "Cada peso debe estar entre 0 y 100."
          : !sumaCorrecta && "Los pesos de la nota deben sumar 100 %."}
      </p>

      <div className="space-y-1.5">
        <Label htmlFor="motivo-pesos" className="text-sm font-medium">
          Motivo del cambio *
        </Label>
        <Textarea
          id="motivo-pesos"
          placeholder="Indique la justificación o acuerdo directivo para este cambio..."
          rows={3}
          value={motivo}
          disabled={isLoading}
          onChange={(e) => setMotivo(e.target.value)}
        />
      </div>

      <div className="flex justify-end gap-2.5 pt-3">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
          className="h-10 gap-1.5 rounded-full px-4.5 text-xs font-semibold"
        >
          <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" />
          <span>Cancelar</span>
        </Button>
        <Button
          type="submit"
          disabled={!valido || isLoading}
          className="shadow-primary/20 h-10 gap-1.5 rounded-full px-5 text-xs font-semibold shadow-md"
        >
          {isLoading ? (
            <Spinner className="size-3.5" />
          ) : (
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-3.5" />
          )}
          <span>Guardar pesos</span>
        </Button>
      </div>
    </form>
  );
}

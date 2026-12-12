"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/common/spinner";
import { NOMBRES_BIMESTRE, type AnioAcademico } from "../../types";
import { bimestresSchema, type BimestresFormValues } from "../../schemas";
import { cantidadPeriodos } from "../../utils";
import { CampoFecha } from "@/components/common/date-field";

interface BimestresFormProps {
  anio: AnioAcademico;
  onSubmit: (values: BimestresFormValues) => Promise<void>;
  isSubmitting?: boolean;
}

export function BimestresForm({ anio, onSubmit, isSubmitting = false }: BimestresFormProps) {
  const tipoPeriodo = anio.tipoPeriodo ?? "bimestre";
  const nombres = NOMBRES_BIMESTRE.slice(0, cantidadPeriodos(tipoPeriodo));
  const existentes = [...anio.bimestres].sort((a, b) => a.numero - b.numero);
  const form = useForm<BimestresFormValues>({
    resolver: zodResolver(bimestresSchema),
    defaultValues: {
      fechaInicio: anio.fechaInicio,
      fechaFin: anio.fechaFin,
      tipoPeriodo,
      bimestres: nombres.map((_, indice) => {
        const numero = indice + 1;
        const actual = existentes.find((item) => item.numero === numero);
        return {
          numero,
          fechaInicio: actual?.fechaInicio ?? "",
          fechaFin: actual?.fechaFin ?? "",
        };
      }),
    },
  });

  const bloqueado = anio.estado !== "planificado";

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);
      })}
    >
      {nombres.map((nombre, indice) => (
        <div
          key={nombre}
          className="bg-card grid items-end gap-3 rounded-xl border p-4 sm:grid-cols-[2.5rem_1fr_1fr]"
        >
          <span className="bg-muted text-muted-foreground flex size-9 items-center justify-center rounded-full text-xs font-bold sm:mb-0.5">
            {nombre}
          </span>
          <CampoFecha
            control={form.control}
            name={`bimestres.${indice}.fechaInicio`}
            label="Inicio *"
            required
            disabled={bloqueado}
            error={form.formState.errors.bimestres?.[indice]?.fechaInicio?.message}
          />
          <CampoFecha
            control={form.control}
            name={`bimestres.${indice}.fechaFin`}
            label="Fin *"
            required
            disabled={bloqueado}
            error={form.formState.errors.bimestres?.[indice]?.fechaFin?.message}
          />
        </div>
      ))}
      {bloqueado ? (
        <p className="text-muted-foreground text-xs">
          Solo se pueden modificar las fechas de un año planificado.
        </p>
      ) : (
        <div className="flex justify-end pt-3">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="shadow-primary/20 h-10 gap-1.5 rounded-full px-5 text-xs font-semibold shadow-md"
          >
            {isSubmitting ? (
              <Spinner className="size-3.5" />
            ) : (
              <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-3.5" />
            )}
            <span>Guardar periodos</span>
          </Button>
        </div>
      )}
    </form>
  );
}

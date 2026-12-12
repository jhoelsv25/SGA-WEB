"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Spinner } from "@/components/common/spinner";
import { useCatalogo } from "@/features/catalogos";
import { CampoFecha } from "@/components/common/date-field";
import { eventoSchema, type EventoFormValues } from "../../schemas";
import type { EventoCalendario } from "../../types";

interface EventoFormProps {
  evento?: EventoCalendario | null;
  onSubmit: (values: EventoFormValues) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function EventoForm({ evento, onSubmit, onCancel, isSubmitting = false }: EventoFormProps) {
  const form = useForm<EventoFormValues>({
    resolver: zodResolver(eventoSchema),
    defaultValues: {
      titulo: evento?.titulo ?? "",
      descripcion: evento?.descripcion ?? "",
      tipo: evento?.tipo ?? "feriado",
      fechaInicio: evento?.fechaInicio ?? "",
      fechaFin: evento?.fechaFin ?? "",
      suspendeClases: evento?.suspendeClases ?? true,
      personalLabora: evento?.tipo !== "feriado" && (evento?.personalLabora ?? false),
    },
  });

  const tiposDeEvento = useCatalogo("tipo_evento");
  const tipo = useWatch({ control: form.control, name: "tipo" });
  const suspende = useWatch({ control: form.control, name: "suspendeClases" });

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit({
          ...values,
          personalLabora:
            values.tipo !== "feriado" && values.suspendeClases && values.personalLabora,
        });
      })}
    >
      <div className="space-y-1.5">
        <Label htmlFor="titulo" className="text-sm font-medium">
          Título *
        </Label>
        <Input
          id="titulo"
          placeholder="Nombre del evento"
          disabled={isSubmitting}
          aria-invalid={Boolean(form.formState.errors.titulo)}
          {...form.register("titulo")}
        />
        <p className="text-muted-foreground text-xs">Nombre con el que se ve en el calendario.</p>
        {form.formState.errors.titulo ? (
          <p className="text-destructive text-xs font-medium">
            {form.formState.errors.titulo.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="tipo" className="text-sm font-medium">
          Tipo *
        </Label>
        <Controller
          control={form.control}
          name="tipo"
          render={({ field }) => (
            <Select
              value={field.value}
              onValueChange={(valor) => {
                field.onChange(valor);
                const elegido = tiposDeEvento.valores.find((v) => v.codigo === valor);
                const suspendeClases = elegido?.suspendeClases ?? valor === "feriado";
                form.setValue("suspendeClases", suspendeClases);
                if (valor === "feriado" || !suspendeClases) {
                  form.setValue("personalLabora", false);
                }
              }}
            >
              <SelectTrigger id="tipo" className="w-full">
                <SelectValue placeholder="Tipo de evento" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {tiposDeEvento.opciones(evento?.id ? evento.tipo : null).map((tipo) => (
                    <SelectItem key={tipo.value} value={tipo.value}>
                      {tipo.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          )}
        />
        <p className="text-muted-foreground text-xs">
          Cada tipo indica si suspende clases; puede cambiarlo para este evento.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <CampoFecha
          control={form.control}
          name="fechaInicio"
          label="Inicio *"
          required
          hint="La fecha de fin puede ser el mismo día."
          disabled={isSubmitting}
          error={form.formState.errors.fechaInicio?.message}
        />
        <CampoFecha
          control={form.control}
          name="fechaFin"
          label="Fin *"
          required
          disabled={isSubmitting}
          error={form.formState.errors.fechaFin?.message}
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <Controller
            control={form.control}
            name="suspendeClases"
            render={({ field }) => (
              <Checkbox
                id="suspende"
                checked={field.value}
                disabled={isSubmitting}
                onCheckedChange={(marcado) => field.onChange(marcado === true)}
              />
            )}
          />
          <Label htmlFor="suspende" className="text-sm font-medium">
            Suspende clases
          </Label>
        </div>
        <p className="text-muted-foreground text-xs">
          Esos días no cuentan como sesión. Las sesiones ya firmadas se conservan.
        </p>
      </div>

      {suspende && tipo !== "feriado" && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Controller
              control={form.control}
              name="personalLabora"
              render={({ field }) => (
                <Checkbox
                  id="personal-labora"
                  checked={field.value}
                  disabled={isSubmitting}
                  onCheckedChange={(marcado) => field.onChange(marcado === true)}
                />
              )}
            />
            <Label htmlFor="personal-labora" className="text-sm font-medium">
              El personal trabaja
            </Label>
          </div>
          <p className="text-muted-foreground text-xs">
            Márcalo en las semanas de gestión: docentes y auxiliares deben registrar su asistencia.
          </p>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="descripcion" className="text-sm font-medium">
          Descripción (Opcional)
        </Label>
        <Textarea
          id="descripcion"
          rows={3}
          placeholder="Detalle del evento"
          disabled={isSubmitting}
          {...form.register("descripcion")}
        />
      </div>

      <div className="flex justify-end gap-2.5 pt-3">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
          className="h-10 gap-1.5 rounded-full px-4.5 text-xs font-semibold"
        >
          <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" />
          <span>Cancelar</span>
        </Button>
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
          <span>Guardar evento</span>
        </Button>
      </div>
    </form>
  );
}

"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/common/spinner";
import {
  ETIQUETA_TIPO_VARIABLE,
  obtenerDependenciaTabla,
  permiteVacioVariable,
} from "../../consts";
import {
  createEditVariableSchema,
  type EditVariableFormValues,
} from "../../schemas/variable.schema";
import type { VariableSistema } from "../../types";
import { TablaMultiSelector } from "./tabla-multi-selector";

interface EditVariableFormProps {
  variable: VariableSistema;
  onSubmit: (codigo: string, valor: string, motivoCambio: string) => Promise<void>;
  isLoading?: boolean;
  onCancel: () => void;
}

const TECLAS_CONTROL = new Set([
  "Backspace",
  "Delete",
  "Tab",
  "Enter",
  "Escape",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End",
]);

function bloquearEntradaInvalida(
  e: React.KeyboardEvent<HTMLInputElement>,
  tipo: "entero" | "decimal",
  permiteNegativo: boolean,
) {
  if (e.ctrlKey || e.metaKey || e.altKey || TECLAS_CONTROL.has(e.key)) {
    return;
  }

  if (/^\d$/.test(e.key)) return;

  if (e.key === "-" && permiteNegativo) {
    const input = e.currentTarget;
    const enInicio = input.selectionStart === 0;
    const yaTieneSigno = input.value.includes("-") && input.selectionStart === input.selectionEnd;
    if (enInicio && !yaTieneSigno) return;
  }

  if (tipo === "decimal" && e.key === ".") {
    const input = e.currentTarget;
    const seleccion = input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0);
    if (!input.value.includes(".") || seleccion.includes(".")) return;
  }

  e.preventDefault();
}

export function EditVariableForm({
  variable,
  onSubmit,
  isLoading = false,
  onCancel,
}: EditVariableFormProps) {
  const schema = React.useMemo(() => createEditVariableSchema(variable), [variable]);
  const dependencia = React.useMemo(() => obtenerDependenciaTabla(variable), [variable]);
  const permiteVacio = permiteVacioVariable(variable.codigo);
  const permiteNegativo = variable.valorMinimo === null || variable.valorMinimo < 0;

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditVariableFormValues>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: {
      valor: variable.valor,
      motivoCambio: "",
    },
  });

  const rangoTexto = React.useMemo(() => {
    if (variable.valorMinimo !== null && variable.valorMaximo !== null) {
      return `Entre ${variable.valorMinimo} y ${variable.valorMaximo}${variable.unidad ? ` ${variable.unidad}` : ""}`;
    }
    if (variable.valorMinimo !== null) {
      return `Mínimo ${variable.valorMinimo}${variable.unidad ? ` ${variable.unidad}` : ""}`;
    }
    if (variable.valorMaximo !== null) {
      return `Máximo ${variable.valorMaximo}${variable.unidad ? ` ${variable.unidad}` : ""}`;
    }
    return null;
  }, [variable]);

  const handleFormSubmit = async (values: EditVariableFormValues) => {
    await onSubmit(variable.codigo, values.valor.trim(), values.motivoCambio.trim());
  };

  const etiquetaTipo = dependencia?.etiqueta ?? ETIQUETA_TIPO_VARIABLE[variable.tipo];

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="valor" className="text-sm font-medium">
            Nuevo valor {permiteVacio ? "" : "*"}
            {variable.unidad ? ` (${variable.unidad})` : ""}
          </Label>
          <Badge variant="outline" className="text-muted-foreground text-[11px] font-medium">
            Tipo: {etiquetaTipo}
          </Badge>
        </div>

        {dependencia ? (
          <Controller
            name="valor"
            control={control}
            render={({ field }) => (
              <TablaMultiSelector
                dependencia={dependencia}
                value={field.value}
                onChange={field.onChange}
                disabled={!variable.editable || isLoading}
              />
            )}
          />
        ) : variable.tipo === "booleano" ? (
          <Controller
            name="valor"
            control={control}
            render={({ field }) => {
              const activo = field.value === "true" || field.value === "1";
              return (
                <label
                  htmlFor="valor"
                  className="border-border/80 bg-background flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3"
                >
                  <div className="space-y-0.5">
                    <p className="text-foreground text-sm font-medium">
                      {activo ? "Activado" : "Desactivado"}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      Active o desactive esta regla según corresponda.
                    </p>
                  </div>
                  <Switch
                    id="valor"
                    checked={activo}
                    disabled={!variable.editable || isLoading}
                    onCheckedChange={(checked) => field.onChange(checked ? "true" : "false")}
                  />
                </label>
              );
            }}
          />
        ) : variable.tipo === "entero" ? (
          <Input
            id="valor"
            type="text"
            inputMode="numeric"
            placeholder="Ej: 15"
            disabled={!variable.editable || isLoading}
            aria-invalid={Boolean(errors.valor)}
            onKeyDown={(e) => bloquearEntradaInvalida(e, "entero", permiteNegativo)}
            {...register("valor")}
          />
        ) : variable.tipo === "decimal" ? (
          <Input
            id="valor"
            type="text"
            inputMode="decimal"
            placeholder="Ej: 25.5"
            disabled={!variable.editable || isLoading}
            aria-invalid={Boolean(errors.valor)}
            onKeyDown={(e) => bloquearEntradaInvalida(e, "decimal", permiteNegativo)}
            {...register("valor")}
          />
        ) : variable.tipo === "fecha" ? (
          <Input
            id="valor"
            type="date"
            disabled={!variable.editable || isLoading}
            aria-invalid={Boolean(errors.valor)}
            {...register("valor")}
          />
        ) : variable.tipo === "hora" ? (
          <Input
            id="valor"
            type="time"
            disabled={!variable.editable || isLoading}
            aria-invalid={Boolean(errors.valor)}
            {...register("valor")}
          />
        ) : (
          <Input
            id="valor"
            type="text"
            placeholder={permiteVacio ? "Dejar vacío para omitir" : "Ingrese el nuevo valor"}
            disabled={!variable.editable || isLoading}
            aria-invalid={Boolean(errors.valor)}
            {...register("valor")}
          />
        )}

        {rangoTexto && (
          <p className="text-muted-foreground text-xs">Límites permitidos: {rangoTexto}.</p>
        )}
        {variable.tipo === "entero" && (
          <p className="text-muted-foreground text-xs">
            Solo acepta números enteros (sin decimales ni letras).
          </p>
        )}
        {variable.tipo === "decimal" && (
          <p className="text-muted-foreground text-xs">
            Acepta números decimales usando punto (por ejemplo: 25.5).
          </p>
        )}
        {dependencia && (
          <p className="text-muted-foreground text-xs">
            Use el selector para agregar elementos o quite cualquiera desde las etiquetas.
            {dependencia.permiteVacio ? " Si lo deja vacío, esta opción queda desactivada." : ""}
          </p>
        )}
        {!dependencia && variable.tipo === "lista" && (
          <p className="text-muted-foreground text-xs">
            Escriba los valores separados por comas (sin elementos vacíos).
          </p>
        )}
        {!dependencia && variable.tipo === "texto" && permiteVacio && (
          <p className="text-muted-foreground text-xs">
            Puede dejar este campo vacío si no desea mostrarlo.
          </p>
        )}
        {errors.valor && (
          <p className="text-destructive text-xs font-medium">{errors.valor.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="motivoCambio" className="text-sm font-medium">
          Motivo del cambio *
        </Label>
        <Textarea
          id="motivoCambio"
          placeholder="Indique la justificación o acuerdo directivo para este cambio..."
          rows={3}
          disabled={!variable.editable || isLoading}
          aria-invalid={Boolean(errors.motivoCambio)}
          {...register("motivoCambio")}
        />
        <p className="text-muted-foreground text-xs">
          Este motivo quedará registrado de forma inmutable en el historial y en la bitácora de
          auditoría.
        </p>
        {errors.motivoCambio && (
          <p className="text-destructive text-xs font-medium">{errors.motivoCambio.message}</p>
        )}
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
          disabled={!variable.editable || isLoading}
          className="shadow-primary/20 h-10 gap-1.5 rounded-full px-5 text-xs font-semibold shadow-md"
        >
          {isLoading ? (
            <Spinner className="size-3.5" />
          ) : (
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-3.5" />
          )}
          <span>Guardar cambios</span>
        </Button>
      </div>
    </form>
  );
}

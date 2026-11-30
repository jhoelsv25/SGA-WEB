"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SelectOption } from "@/components/common/select";
import { DatePicker } from "@/components/common/date-picker";
import { Switch } from "@/components/ui/switch";
import { useActualizarMaterial, usePlanificarMaterial } from "../../hooks";
import { TIPOS_MATERIAL, DIAS_SEMANA } from "../../consts";
import type { BloqueCurso, Material, TipoMaterial } from "../../types";

export interface PlanificarMaterialFormProps {
  unidadId: string;
  bloques: BloqueCurso[];
  material?: Material | null;
  onCancel: () => void;
  onSuccess?: () => void;
}

function aFecha(valor: string | null | undefined): Date | undefined {
  if (!valor) return undefined;
  const [a, m, d] = valor.slice(0, 10).split("-").map(Number);
  return new Date(a, m - 1, d);
}

function aISO(fecha: Date | undefined): string {
  if (!fecha) return "";
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(
    fecha.getDate(),
  ).padStart(2, "0")}`;
}

const HORARIO_LIBRE = "libre";

function proximaFechaDeDiaSemana(diaSemana: number): Date {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  // DIAS_SEMANA usa 1=Lunes..7=Domingo o 0=Domingo..6=Sábado; normalizamos módulo 7
  const diaObjetivo = diaSemana % 7;
  const diff = (diaObjetivo - hoy.getDay() + 7) % 7;
  const resultado = new Date(hoy);
  resultado.setDate(hoy.getDate() + diff);
  return resultado;
}

export function PlanificarMaterialForm({
  unidadId,
  bloques,
  material,
  onCancel,
  onSuccess,
}: PlanificarMaterialFormProps) {
  const esEdicion = Boolean(material);
  const puedeEditarFecha =
    !material || (material.esPlanificado && !material.fechaCongelada && !material.publicadoEn);

  const [titulo, setTitulo] = React.useState(material?.titulo ?? "");
  const [descripcion, setDescripcion] = React.useState(material?.descripcion ?? "");
  const [tipo, setTipo] = React.useState<TipoMaterial>(material?.tipo ?? "documento");
  const [horarioId, setHorarioId] = React.useState<string>(material?.horarioId ?? HORARIO_LIBRE);
  const tieneBloque = horarioId !== HORARIO_LIBRE;
  const [fechaClase, setFechaClase] = React.useState<Date | undefined>(
    material?.horarioId ? aFecha(material.fechaProgramada) : undefined,
  );
  const [fechaProgramada, setFechaProgramada] = React.useState<Date | undefined>(
    !material?.horarioId ? aFecha(material?.fechaProgramada) : undefined,
  );
  const [visible, setVisible] = React.useState<boolean>(material?.visible ?? true);
  const [error, setError] = React.useState<string | null>(null);

  const planificar = usePlanificarMaterial();
  const actualizar = useActualizarMaterial();
  const isPending = planificar.isPending || actualizar.isPending;
  const bloqueElegido = tieneBloque ? bloques.find((b) => b.id === horarioId) : undefined;

  const handleSeleccionarHorario = (nuevoId: string) => {
    setHorarioId(nuevoId);
    if (nuevoId !== HORARIO_LIBRE) {
      const bloque = bloques.find((b) => b.id === nuevoId);
      if (bloque && !fechaClase) {
        setFechaClase(proximaFechaDeDiaSemana(bloque.diaSemana));
      }
    }
  };

  const enviar = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!titulo.trim()) {
      setError("Ingrese el título del material.");
      return;
    }
    if (puedeEditarFecha) {
      if (tieneBloque && !fechaClase) {
        setError("Indique la fecha de la clase del bloque elegido.");
        return;
      }
      if (!tieneBloque && !fechaProgramada) {
        setError("Indique la fecha programada del material.");
        return;
      }
    }

    const horarioIdEnviar = tieneBloque ? horarioId : undefined;

    if (esEdicion && material) {
      actualizar.mutate(
        {
          id: material.id,
          titulo: titulo.trim(),
          descripcion: descripcion.trim() || undefined,
          visible,
          ...(puedeEditarFecha
            ? {
                horarioId: horarioIdEnviar,
                fechaClase: tieneBloque ? aISO(fechaClase) : undefined,
                fechaProgramada: !tieneBloque ? aISO(fechaProgramada) : undefined,
              }
            : {}),
        },
        {
          onSuccess: () => {
            onSuccess?.();
          },
          onError: (err) => {
            setError(err.message);
          },
        },
      );
      return;
    }

    planificar.mutate(
      {
        unidadId,
        titulo: titulo.trim(),
        descripcion: descripcion.trim() || undefined,
        tipo,
        horarioId: horarioIdEnviar,
        fechaClase: tieneBloque ? aISO(fechaClase) : undefined,
        fechaProgramada: !tieneBloque ? aISO(fechaProgramada) : undefined,
      },
      {
        onSuccess: () => {
          onSuccess?.();
        },
        onError: (err) => {
          setError(err.message);
        },
      },
    );
  };

  return (
    <form onSubmit={enviar} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="material-titulo" className="text-sm font-medium">
          Título *
        </Label>
        <Input
          id="material-titulo"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Ej. Video de repaso de ecuaciones"
          maxLength={150}
          disabled={isPending}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="material-descripcion" className="text-sm font-medium">
          Descripción (opcional)
        </Label>
        <Textarea
          id="material-descripcion"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Describe brevemente de qué trata este material..."
          maxLength={1000}
          disabled={isPending}
        />
      </div>
      {!esEdicion && (
        <div className="space-y-1.5">
          <Label className="text-sm font-medium">Tipo *</Label>
          <SelectOption
            options={TIPOS_MATERIAL.map((t) => ({ value: t.value, label: t.label }))}
            value={tipo}
            onSelect={(v) => setTipo(v as TipoMaterial)}
            disabled={isPending}
          />
        </div>
      )}
      {puedeEditarFecha && (
        <>
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Clase del horario (opcional)</Label>
            <SelectOption
              options={[
                {
                  value: HORARIO_LIBRE,
                  label: "Sin clase asignada (fecha libre)",
                  description: "Elige cualquier fecha en el calendario",
                },
                ...bloques.map((b) => ({
                  value: b.id,
                  label: `${DIAS_SEMANA[b.diaSemana]} · ${b.horaInicio.slice(0, 5)} a ${b.horaFin.slice(0, 5)}`,
                  description: "Vincular a esta sesión de clase del horario",
                })),
              ]}
              value={horarioId}
              onSelect={handleSeleccionarHorario}
              placeholder="Elige una clase o fecha libre..."
              searchPlaceholder="Buscar día u hora..."
              disabled={isPending}
            />
            <p className="text-muted-foreground text-[11px]">
              Si eliges un horario, se asociará a esa clase del curso; en fecha libre puedes escoger
              cualquier día.
            </p>
          </div>
          {tieneBloque ? (
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">
                Fecha de la clase ({bloqueElegido ? DIAS_SEMANA[bloqueElegido.diaSemana] : ""}) *
              </Label>
              <DatePicker
                date={fechaClase}
                onSelect={setFechaClase}
                disabled={isPending}
                className="w-full"
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Fecha programada *</Label>
              <DatePicker
                date={fechaProgramada}
                onSelect={setFechaProgramada}
                disabled={isPending}
                className="w-full"
              />
            </div>
          )}
          {!esEdicion && (
            <p className="text-muted-foreground bg-muted/40 rounded-lg border px-3 py-2 text-[11px]">
              Nota: aquí solo planificas el tema y la fecha. El archivo o enlace se sube después al
              hacer clic en <span className="text-foreground font-semibold">Publicar</span> sobre
              este material (o usa{" "}
              <span className="text-foreground font-semibold">Material extra</span> si ya deseas
              subirlo ahora mismo).
            </p>
          )}
        </>
      )}
      {esEdicion && (
        <div className="flex items-center justify-between rounded-md border p-3">
          <div>
            <p className="text-sm font-medium">Visible para los estudiantes</p>
            <p className="text-muted-foreground text-xs">
              Permite ocultar temporalmente el material sin retirarlo.
            </p>
          </div>
          <Switch checked={visible} onCheckedChange={setVisible} disabled={isPending} />
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="border-destructive/40 bg-destructive/10 text-destructive rounded-md border px-3 py-2 text-xs font-medium"
        >
          {error}
        </div>
      )}
      <div className="flex justify-end gap-2.5 pt-3">
        <Button type="button" variant="outline" className="min-h-10 gap-2" onClick={onCancel}>
          <HugeiconsIcon icon={Cancel01Icon} size={16} />
          <span>Cancelar</span>
        </Button>
        <Button type="submit" disabled={isPending} className="min-h-10 gap-2">
          {isPending ? (
            <Spinner className="size-4" />
          ) : (
            <HugeiconsIcon icon={CheckmarkCircle02Icon} size={16} />
          )}
          <span>{esEdicion ? "Guardar cambios" : "Planificar material"}</span>
        </Button>
      </div>
    </form>
  );
}

"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SelectOption, type SelectOptionItem } from "@/components/common/select";
import { toast } from "@/lib/toast";
import { useCalificarDirecto } from "../../hooks";

const OPCIONES_NOTA_DIRECTA: SelectOptionItem<string>[] = Array.from({ length: 21 }, (_, i) => ({
  value: String(i),
  label:
    i === 20 ? "20 — Excelente" : i >= 15 ? `${i} — Aprobado` : i > 0 ? `${i}` : "0 — Sin nota",
}));

export function FormCalificacionDirecta({
  tareaId,
  matriculaId,
  estudianteNombre,
  onSuccess,
  onSiguiente,
}: {
  tareaId: string;
  matriculaId: string;
  estudianteNombre: string;
  onSuccess: () => void;
  onSiguiente?: () => void;
}) {
  const calificarDirecto = useCalificarDirecto();
  const [nota, setNota] = React.useState<string>("");
  const [retroalimentacion, setRetroalimentacion] = React.useState("");

  const handleGuardar = async (): Promise<boolean> => {
    if (nota === "") {
      toast.error("Seleccione una calificación entre 0 y 20.");
      return false;
    }
    const notaNum = Number(nota);
    if (!Number.isInteger(notaNum) || notaNum < 0 || notaNum > 20) {
      toast.error("La nota debe ser un número entero entre 0 y 20.");
      return false;
    }
    if (!matriculaId) {
      toast.error("No se encontró la matrícula del estudiante.");
      return false;
    }
    try {
      await calificarDirecto.mutateAsync({
        tareaId,
        matriculaId,
        nota: notaNum,
        retroalimentacion: retroalimentacion.trim() || undefined,
      });
      onSuccess();
      return true;
    } catch {
      return false;
    }
  };

  return (
    <div className="space-y-4 pt-2">
      <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 text-xs text-amber-900 dark:border-amber-950 dark:bg-amber-950/20 dark:text-amber-200">
        <p className="font-semibold">Sin entrega virtual registrada</p>
        <p className="text-muted-foreground mt-0.5">
          {estudianteNombre} no ha subido archivos por la plataforma. Puedes asignarle su nota aquí
          directamente si presentó en físico (cartulina, cuaderno, maqueta), expuso en clase, o si
          deseas colocarle 00 por no presentar.
        </p>
      </div>

      <div className="bg-muted/20 space-y-3 rounded-xl border p-4">
        <div>
          <Label className="text-xs font-semibold">Calificación vigesimal (0 a 20) *</Label>
          <SelectOption<string>
            options={OPCIONES_NOTA_DIRECTA}
            value={nota}
            onSelect={(val) => setNota(val)}
            placeholder="Seleccione una nota..."
            className="mt-1"
          />
        </div>

        <div>
          <Label htmlFor="input-retro-directa" className="text-xs font-semibold">
            Retroalimentación u observación (opcional)
          </Label>
          <Textarea
            id="input-retro-directa"
            value={retroalimentacion}
            onChange={(e) => setRetroalimentacion(e.target.value)}
            placeholder="Ej. 'Entregó proyecto en físico en el aula' o 'Presentación oral destacada'..."
            rows={3}
            className="mt-1 resize-y text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onSiguiente}
            disabled={!onSiguiente}
            className="text-xs"
          >
            <span>Omitir y pasar al siguiente</span>
            <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
          </Button>

          <div className="flex gap-2">
            <Button
              type="button"
              onClick={() => void handleGuardar()}
              disabled={calificarDirecto.isPending}
              className="gap-1.5"
            >
              <HugeiconsIcon icon={CheckmarkCircle02Icon} size={16} />
              {calificarDirecto.isPending ? "Guardando..." : "Guardar calificación"}
            </Button>

            {onSiguiente && (
              <Button
                type="button"
                onClick={async () => {
                  if (await handleGuardar()) onSiguiente();
                }}
                disabled={calificarDirecto.isPending}
                className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5"
              >
                <span>Guardar y siguiente</span>
                <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Cancel01Icon, ChartColumnIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface BorradorEncuesta {
  pregunta: string;
  opciones: string[];
}

export function ComposerEncuestaMuro({
  encuesta,
  disabled,
  onChange,
  onQuitar,
}: {
  encuesta: BorradorEncuesta;
  disabled?: boolean;
  onChange: (encuesta: BorradorEncuesta) => void;
  onQuitar: () => void;
}) {
  const actualizarOpcion = (idx: number, texto: string) => {
    const siguientes = [...encuesta.opciones];
    siguientes[idx] = texto;
    onChange({ ...encuesta, opciones: siguientes });
  };

  const agregarOpcion = () => {
    if (encuesta.opciones.length >= 6) return;
    onChange({ ...encuesta, opciones: [...encuesta.opciones, ""] });
  };

  const quitarOpcion = (idx: number) => {
    if (encuesta.opciones.length <= 2) return;
    onChange({
      ...encuesta,
      opciones: encuesta.opciones.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="bg-muted/25 space-y-2.5 rounded-xl border p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold">
          <HugeiconsIcon icon={ChartColumnIcon} size={15} className="text-primary" />
          <span>Encuesta rápida (2 a 6 opciones)</span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-destructive h-7 gap-1 px-2 text-xs"
          onClick={onQuitar}
          disabled={disabled}
        >
          <HugeiconsIcon icon={Cancel01Icon} size={13} />
          Quitar
        </Button>
      </div>

      <div className="space-y-1">
        <Label htmlFor="encuesta-pregunta" className="text-xs">
          Pregunta de la encuesta *
        </Label>
        <Input
          id="encuesta-pregunta"
          value={encuesta.pregunta}
          onChange={(e) => onChange({ ...encuesta, pregunta: e.target.value })}
          placeholder="Ej. ¿Qué día prefieren el repaso de ejercicios?"
          maxLength={250}
          disabled={disabled}
          className="h-8.5 text-xs"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Opciones</Label>
        {encuesta.opciones.map((opcion, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            <Input
              value={opcion}
              onChange={(e) => actualizarOpcion(idx, e.target.value)}
              placeholder={`Opción ${idx + 1}`}
              maxLength={120}
              disabled={disabled}
              className="h-8 text-xs"
            />
            {encuesta.opciones.length > 2 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-destructive size-8 shrink-0"
                onClick={() => quitarOpcion(idx)}
                disabled={disabled}
                title="Eliminar opción"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={14} />
              </Button>
            )}
          </div>
        ))}

        {encuesta.opciones.length < 6 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={agregarOpcion}
            disabled={disabled}
            className="h-7.5 gap-1 text-xs"
          >
            <HugeiconsIcon icon={Add01Icon} size={13} />
            Agregar opción
          </Button>
        )}
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Cancel01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export interface OpcionFormatoArchivo {
  value: string;
  label: string;
  detalle: string;
}

export const FORMATOS_ARCHIVO_OPCIONES: readonly OpcionFormatoArchivo[] = [
  { value: "pdf", label: "PDF", detalle: ".pdf" },
  { value: "imagen", label: "Imágenes", detalle: "JPG, PNG, WEBP, GIF" },
  { value: "docx", label: "Word", detalle: ".docx" },
  { value: "doc", label: "Word (antiguo)", detalle: ".doc" },
  { value: "pptx", label: "PowerPoint", detalle: ".pptx" },
  { value: "xlsx", label: "Excel", detalle: ".xlsx" },
  { value: "txt", label: "Texto", detalle: ".txt" },
  { value: "mp4", label: "Video MP4", detalle: ".mp4" },
  { value: "mp3", label: "Audio MP3", detalle: ".mp3" },
  { value: "zip", label: "Comprimido ZIP", detalle: ".zip" },
];

const ETIQUETA_POR_VALOR = new Map(FORMATOS_ARCHIVO_OPCIONES.map((f) => [f.value, f.label]));

function parsearFormatos(valor: string): string[] {
  if (!valor.trim()) return [];
  const vistos = new Set<string>();
  const lista: string[] = [];
  for (const parte of valor.split(",")) {
    const limpio = parte.trim().toLowerCase().replace(/^\./, "");
    if (limpio && !vistos.has(limpio)) {
      vistos.add(limpio);
      lista.push(limpio);
    }
  }
  return lista;
}

export interface SelectorFormatosArchivoProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

/**
 * Selector de formatos de archivo permitidos mediante chips removibles y popover multi-selección.
 * Serializa como lista separada por comas compatible con `validarExtensionArchivo` del backend.
 */
export function SelectorFormatosArchivo({
  value,
  onChange,
  disabled = false,
}: SelectorFormatosArchivoProps) {
  const [open, setOpen] = React.useState(false);
  const seleccionados = React.useMemo(() => parsearFormatos(value), [value]);

  const actualizar = (nuevos: string[]) => {
    onChange(nuevos.join(", "));
  };

  const toggleFormato = (formato: string) => {
    if (seleccionados.includes(formato)) {
      actualizar(seleccionados.filter((f) => f !== formato));
    } else {
      actualizar([...seleccionados, formato]);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="bg-background border-input flex min-h-10 flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2">
        <div className="flex flex-1 flex-wrap items-center gap-1.5">
          {seleccionados.length === 0 ? (
            <span className="bg-muted text-muted-foreground inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium">
              Cualquier formato permitido
            </span>
          ) : (
            seleccionados.map((formato) => (
              <span
                key={formato}
                className="bg-primary/10 text-primary border-primary/20 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold"
              >
                <span>{ETIQUETA_POR_VALOR.get(formato) ?? formato.toUpperCase()}</span>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => toggleFormato(formato)}
                    className="hover:text-destructive ml-0.5 transition-colors"
                    aria-label={`Quitar formato ${formato}`}
                  >
                    <HugeiconsIcon icon={Cancel01Icon} size={12} />
                  </button>
                )}
              </span>
            ))
          )}
        </div>

        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              className="h-7 shrink-0 gap-1 rounded-full px-2.5 text-xs"
            >
              <HugeiconsIcon icon={Add01Icon} size={13} />
              Elegir formatos
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-72 rounded-2xl p-3 shadow-lg">
            <div className="mb-2 flex items-center justify-between border-b pb-2">
              <span className="text-foreground text-xs font-semibold">Formatos permitidos</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => actualizar(["pdf", "docx", "imagen"])}
                  className="text-primary text-[11px] font-medium hover:underline"
                >
                  Básicos
                </button>
                <span className="text-muted-foreground text-[11px]">·</span>
                <button
                  type="button"
                  onClick={() => actualizar([])}
                  className="text-muted-foreground hover:text-foreground text-[11px] font-medium"
                >
                  Cualquiera
                </button>
              </div>
            </div>

            <div className="grid max-h-60 grid-cols-1 gap-1 overflow-y-auto pr-0.5">
              {FORMATOS_ARCHIVO_OPCIONES.map((opt) => {
                const activo = seleccionados.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleFormato(opt.value)}
                    className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                      activo
                        ? "bg-primary/10 text-primary font-semibold"
                        : "hover:bg-muted text-foreground"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`flex size-4 items-center justify-center rounded-sm border ${
                          activo
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-muted-foreground/40"
                        }`}
                      >
                        {activo && <HugeiconsIcon icon={CheckmarkCircle02Icon} size={11} />}
                      </span>
                      <span>{opt.label}</span>
                    </span>
                    <span className="text-muted-foreground font-mono text-[10px]">
                      {opt.detalle}
                    </span>
                  </button>
                );
              })}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <p className="text-muted-foreground text-xs">
        Selecciona los formatos aceptados o déjalo vacío para permitir cualquier tipo de archivo.
      </p>
    </div>
  );
}

"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  Cancel01Icon,
  File01Icon,
  Link01Icon,
  Upload01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { nombreDeAdjunto } from "../../utils";
import type { AdjuntoMaterial, TipoMaterial } from "../../types";

const MAX_ARCHIVOS = 5;
const MAX_ADJUNTOS_TOTAL = 8;

export function AdjuntosMaterialInput({
  tipo,
  tamanoMaximoMb,
  archivos,
  enlaces,
  conservados = [],
  accept,
  disabled,
  onArchivosChange,
  onEnlacesChange,
  onConservadosChange,
  onError,
}: {
  tipo: TipoMaterial;
  tamanoMaximoMb: number;
  archivos: File[];
  enlaces: string[];
  conservados?: AdjuntoMaterial[];
  accept?: string;
  disabled?: boolean;
  onArchivosChange: (archivos: File[]) => void;
  onEnlacesChange: (enlaces: string[]) => void;
  onConservadosChange?: (conservados: AdjuntoMaterial[]) => void;
  onError: (mensaje: string | null) => void;
}) {
  const inputFileRef = React.useRef<HTMLInputElement | null>(null);
  const [enlaceBorrador, setEnlaceBorrador] = React.useState("");

  const totalActual = conservados.length + archivos.length + enlaces.length;

  const handleSeleccionarArchivos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const lista = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (lista.length === 0) return;

    const maxBytes = tamanoMaximoMb * 1024 * 1024;
    for (const f of lista) {
      if (f.size > maxBytes) {
        onError(`«${f.name}» supera el máximo permitido de ${tamanoMaximoMb} MB.`);
        return;
      }
    }

    if (archivos.length + lista.length > MAX_ARCHIVOS) {
      onError(`Puedes subir hasta ${MAX_ARCHIVOS} archivos por material.`);
      return;
    }

    if (totalActual + lista.length > MAX_ADJUNTOS_TOTAL) {
      onError(`Máximo ${MAX_ADJUNTOS_TOTAL} adjuntos en total (archivos + enlaces).`);
      return;
    }

    onError(null);
    onArchivosChange([...archivos, ...lista]);
  };

  const handleAgregarEnlace = () => {
    const limpio = enlaceBorrador.trim();
    if (!limpio) return;
    if (!/^https?:\/\/\S+$/i.test(limpio)) {
      onError("Ingrese un enlace válido que empiece con http:// o https://.");
      return;
    }
    if (totalActual >= MAX_ADJUNTOS_TOTAL) {
      onError(`Máximo ${MAX_ADJUNTOS_TOTAL} adjuntos en total (archivos + enlaces).`);
      return;
    }
    if (enlaces.includes(limpio)) {
      setEnlaceBorrador("");
      return;
    }
    onError(null);
    onEnlacesChange([...enlaces, limpio]);
    setEnlaceBorrador("");
  };

  return (
    <div className="space-y-3">
      {/* Subida múltiple de archivos */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">
            Archivos ({archivos.length}/{MAX_ARCHIVOS})
          </Label>
          <span className="text-muted-foreground text-[11px]">Máx. {tamanoMaximoMb} MB c/u</span>
        </div>

        <input
          ref={inputFileRef}
          type="file"
          multiple
          accept={accept}
          className="hidden"
          disabled={disabled}
          onChange={handleSeleccionarArchivos}
        />

        <button
          type="button"
          disabled={
            disabled || archivos.length >= MAX_ARCHIVOS || totalActual >= MAX_ADJUNTOS_TOTAL
          }
          onClick={() => inputFileRef.current?.click()}
          className="border-border/80 hover:border-primary/50 hover:bg-muted/30 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-3 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          <HugeiconsIcon icon={Upload01Icon} size={16} className="text-primary" />
          <span>Adjuntar uno o varios archivos</span>
        </button>
      </div>

      {/* Enlaces web múltiples */}
      <div className="space-y-1.5">
        <Label htmlFor="material-enlace-input" className="text-sm font-medium">
          {tipo === "video"
            ? "Enlaces de video (YouTube, Drive, Vimeo) u otros recursos"
            : "Enlaces web (YouTube, Drive, lecturas, etc.)"}
        </Label>
        <div className="flex items-center gap-2">
          <Input
            id="material-enlace-input"
            value={enlaceBorrador}
            onChange={(e) => {
              setEnlaceBorrador(e.target.value);
              onError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAgregarEnlace();
              }
            }}
            placeholder="https://..."
            maxLength={500}
            disabled={disabled || totalActual >= MAX_ADJUNTOS_TOTAL}
            className="text-xs"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAgregarEnlace}
            disabled={disabled || !enlaceBorrador.trim() || totalActual >= MAX_ADJUNTOS_TOTAL}
            className="h-9 shrink-0 gap-1 text-xs"
          >
            <HugeiconsIcon icon={Add01Icon} size={14} />
            Agregar
          </Button>
        </div>
        {tipo === "video" && (
          <p className="text-muted-foreground text-[11px]">
            💡 Puedes agregar varios videos de YouTube/Drive o combinar enlaces con archivos.
          </p>
        )}
      </div>

      {/* Lista unificada de adjuntos agregados o conservados */}
      {(conservados.length > 0 || archivos.length > 0 || enlaces.length > 0) && (
        <div className="bg-muted/20 space-y-1.5 rounded-xl border p-2.5">
          {conservados.map((adj, idx) => (
            <div
              key={`cons-${adj.url}-${idx}`}
              className="bg-background flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <HugeiconsIcon
                  icon={adj.tipo === "enlace" ? Link01Icon : File01Icon}
                  size={14}
                  className="text-primary shrink-0"
                />
                <span className="truncate font-medium">
                  {adj.nombre || (adj.tipo === "enlace" ? adj.url : nombreDeAdjunto(adj.url))}
                </span>
              </div>
              {onConservadosChange && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onConservadosChange(conservados.filter((_, i) => i !== idx))}
                  className="text-muted-foreground hover:text-destructive shrink-0 p-0.5"
                  title="Quitar adjunto"
                >
                  <HugeiconsIcon icon={Cancel01Icon} size={14} />
                </button>
              )}
            </div>
          ))}

          {archivos.map((file, idx) => (
            <div
              key={`file-${file.name}-${idx}`}
              className="bg-background flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <HugeiconsIcon icon={File01Icon} size={14} className="text-primary shrink-0" />
                <span className="truncate font-medium">{file.name}</span>
                <span className="text-muted-foreground shrink-0 text-[10px]">
                  ({(file.size / 1024 / 1024).toFixed(2)} MB)
                </span>
              </div>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onArchivosChange(archivos.filter((_, i) => i !== idx))}
                className="text-muted-foreground hover:text-destructive shrink-0 p-0.5"
                title="Quitar archivo"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={14} />
              </button>
            </div>
          ))}

          {enlaces.map((url, idx) => (
            <div
              key={`link-${url}-${idx}`}
              className="bg-background flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <HugeiconsIcon icon={Link01Icon} size={14} className="text-primary shrink-0" />
                <span className="truncate text-blue-600 dark:text-blue-400">{url}</span>
              </div>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onEnlacesChange(enlaces.filter((_, i) => i !== idx))}
                className="text-muted-foreground hover:text-destructive shrink-0 p-0.5"
                title="Quitar enlace"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

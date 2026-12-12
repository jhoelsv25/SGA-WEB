"use client";

import { useMemo } from "react";
import { AlertCircleIcon, Delete02Icon, File02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";

interface ListaArchivosLibretasProps {
  archivos: File[];
  cargaHabilitada: boolean;
  tienePreview: boolean;
  validando: boolean;
  mensajeError: string | null;
  onQuitarTodos: () => void;
  onQuitarArchivo: (archivo: File) => void;
  onValidar: () => void;
}

function formatearTamano(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ListaArchivosLibretas({
  archivos,
  cargaHabilitada,
  tienePreview,
  validando,
  mensajeError,
  onQuitarTodos,
  onQuitarArchivo,
  onValidar,
}: ListaArchivosLibretasProps) {
  const totalBytes = useMemo(
    () => archivos.reduce((acum, archivo) => acum + archivo.size, 0),
    [archivos],
  );

  return (
    <>
      {mensajeError ? (
        <div
          role="alert"
          className="border-destructive/40 bg-destructive/10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3.5"
        >
          <div className="flex items-start gap-2.5">
            <HugeiconsIcon
              icon={AlertCircleIcon}
              className="text-destructive mt-0.5 size-5 shrink-0"
            />
            <div className="space-y-0.5">
              <p className="text-destructive text-sm font-semibold">
                No se pudo completar la validación
              </p>
              <p className="text-destructive/90 text-xs">{mensajeError}</p>
            </div>
          </div>
          {archivos.length > 0 && cargaHabilitada ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={validando}
              onClick={onValidar}
              className="border-destructive/40 text-destructive hover:bg-destructive/15 rounded-xl"
            >
              Reintentar
            </Button>
          ) : null}
        </div>
      ) : null}

      {archivos.length > 0 ? (
        <div className="border-border/70 bg-card overflow-hidden rounded-2xl border shadow-xs">
          <div className="border-border/60 bg-muted/25 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-foreground text-sm font-semibold">
                {archivos.length} {archivos.length === 1 ? "archivo listo" : "archivos listos"}
              </span>
              <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 font-mono text-[11px] font-medium">
                {formatearTamano(totalBytes)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-destructive rounded-xl"
                onClick={onQuitarTodos}
              >
                Quitar todos
              </Button>
              <Button
                type="button"
                size="sm"
                variant={tienePreview ? "outline" : "default"}
                className="gap-1.5 rounded-xl px-4"
                disabled={!cargaHabilitada || validando}
                onClick={onValidar}
              >
                {validando ? <Spinner className="size-3.5" /> : null}
                {validando ? "Validando PDF…" : "Validar archivos"}
              </Button>
            </div>
          </div>
          {!cargaHabilitada ? (
            <p
              className="text-warning-text border-border/50 border-b px-4 py-2 text-xs"
              role="status"
            >
              Elige la sección y un periodo con fecha límite para validar.
            </p>
          ) : null}
          <ul className="divide-border/50 max-h-56 divide-y overflow-y-auto">
            {archivos.map((archivo) => (
              <li
                key={`${archivo.name}-${archivo.size}`}
                className="hover:bg-muted/20 flex items-center justify-between gap-3 px-4 py-2.5 text-sm transition-colors"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-lg">
                    <HugeiconsIcon icon={File02Icon} className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-foreground truncate text-xs font-medium sm:text-sm">
                      {archivo.name}
                    </p>
                    <p className="text-muted-foreground font-mono text-[11px]">
                      PDF · {formatearTamano(archivo.size)}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="text-muted-foreground hover:text-destructive shrink-0 rounded-lg"
                  aria-label={`Quitar ${archivo.name}`}
                  title="Quitar archivo"
                  onClick={() => onQuitarArchivo(archivo)}
                >
                  <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </>
  );
}

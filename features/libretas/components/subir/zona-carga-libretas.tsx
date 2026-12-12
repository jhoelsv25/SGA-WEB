"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { CheckmarkCircle02Icon, Folder01Icon, Upload01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { SelectOption } from "@/components/common/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { MAX_ARCHIVOS, tituloBimestre } from "../../constants";
import type { ContextoLibretas } from "../../types";

interface ZonaCargaLibretasProps {
  contexto: ContextoLibretas;
  seccionId: string;
  periodoId: string;
  periodoActual?: ContextoLibretas["periodos"][number];
  cargaHabilitada: boolean;
  tienePreview: boolean;
  onSeccionChange: (seccionId: string) => void;
  onPeriodoChange: (periodoId: string) => void;
  onProgramar: (periodo: ContextoLibretas["periodos"][number]) => void;
  onIncorporarArchivos: (archivos: File[]) => void;
}

const PASOS_CARGA = [
  { titulo: "Cargar y validar", detalle: "Sube los PDF y verifica el código impreso" },
  { titulo: "Procesar y publicar", detalle: "Revisa coincidencias y publica las boletas" },
] as const;

export function ZonaCargaLibretas({
  contexto,
  seccionId,
  periodoId,
  periodoActual,
  cargaHabilitada,
  tienePreview,
  onSeccionChange,
  onPeriodoChange,
  onProgramar,
  onIncorporarArchivos,
}: ZonaCargaLibretasProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const carpetaInputRef = useRef<HTMLInputElement>(null);
  const [arrastrando, setArrastrando] = useState(false);

  function seleccionarDesdeCarpeta(lista: FileList | null) {
    const todos = Array.from(lista ?? []);
    if (todos.length === 0) return;
    // Ignora archivos ocultos del sistema (.DS_Store, Thumbs.db, desktop.ini) al elegir carpeta.
    const pdfs = todos.filter(
      (archivo) =>
        archivo.type === "application/pdf" || archivo.name.toLowerCase().endsWith(".pdf"),
    );
    if (pdfs.length === 0) {
      toast.warning("La carpeta seleccionada no contiene archivos PDF.");
      return;
    }
    onIncorporarArchivos(pdfs);
  }

  return (
    <div className="border-border/70 bg-card space-y-5 rounded-2xl border p-5 shadow-xs">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            Sección
          </Label>
          <SelectOption
            options={contexto.secciones.map((seccion) => ({
              value: seccion.id,
              label: `${seccion.gradoNombre} ${seccion.nombre}`,
            }))}
            value={seccionId || undefined}
            onSelect={onSeccionChange}
            placeholder="Elige la sección"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            Periodo
          </Label>
          <SelectOption
            options={contexto.periodos.map((periodo) => ({
              value: periodo.id,
              label: tituloBimestre(periodo.nombre),
              description: periodo.programada ? undefined : "Sin fecha límite",
            }))}
            value={periodoId || undefined}
            onSelect={onPeriodoChange}
            placeholder="Elige el periodo"
            emptyMessage="Este año académico no tiene periodos configurados"
          />
        </div>
      </div>

      {periodoActual && !periodoActual.programada ? (
        <div
          className="border-warning/40 bg-warning/10 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3"
          role="status"
        >
          <p className="text-warning-text text-sm font-medium">
            {contexto.puedeProgramar
              ? "Fija la fecha límite del periodo para habilitar la carga."
              : "Pide a un responsable que configure la fecha límite del periodo."}
          </p>
          {contexto.puedeProgramar ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-lg"
              onClick={() => onProgramar(periodoActual)}
            >
              Fijar fecha límite
            </Button>
          ) : null}
        </div>
      ) : null}

      <ol className="grid gap-2.5 sm:grid-cols-2" aria-label="Pasos de la carga">
        {PASOS_CARGA.map((paso, indice) => {
          const pasoActual = tienePreview ? 1 : 0;
          const activo = indice === pasoActual;
          const completado = indice < pasoActual;
          return (
            <li
              key={paso.titulo}
              aria-current={activo ? "step" : undefined}
              className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                activo
                  ? "border-primary/60 bg-primary/8 text-foreground"
                  : completado
                    ? "text-foreground border-emerald-500/30 bg-emerald-500/5"
                    : "border-border/60 bg-muted/20 text-muted-foreground"
              }`}
            >
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  activo
                    ? "bg-primary text-primary-foreground"
                    : completado
                      ? "bg-emerald-500 text-white"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {completado ? (
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" />
                ) : (
                  indice + 1
                )}
              </span>
              <div className="min-w-0">
                <p className="text-sm leading-tight font-semibold">{paso.titulo}</p>
                <p className="text-muted-foreground truncate text-[11px]">{paso.detalle}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div
        className={`flex w-full flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-all ${
          arrastrando
            ? "border-primary bg-primary/10 scale-[1.005]"
            : cargaHabilitada
              ? "border-border/80 bg-muted/15 hover:border-primary/50 hover:bg-muted/25"
              : "border-border/50 bg-muted/20 opacity-80"
        }`}
        onDragOver={(evento) => {
          evento.preventDefault();
          setArrastrando(cargaHabilitada);
        }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={(evento) => {
          evento.preventDefault();
          setArrastrando(false);
          onIncorporarArchivos(Array.from(evento.dataTransfer.files));
        }}
      >
        <div className="bg-primary/10 text-primary flex size-12 items-center justify-center rounded-2xl">
          <HugeiconsIcon icon={Upload01Icon} className="size-6" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          {cargaHabilitada ? (
            <p className="text-foreground text-sm font-semibold">
              Arrastra aquí los PDF del SIAGIE o selecciónalos desde tu equipo
            </p>
          ) : (
            <p className="text-warning-text text-sm font-semibold" role="status">
              {contexto.secciones.length === 0
                ? "No tiene secciones asignadas para subir libretas."
                : !seccionId
                  ? "Elija la sección arriba para habilitar la subida."
                  : !periodoId
                    ? "Configure los periodos en Año académico."
                    : "Fije la fecha límite del periodo para habilitar la subida."}
            </p>
          )}
          <p className="text-muted-foreground text-xs">
            SGA identifica automáticamente a cada estudiante por el código impreso en su libreta.
          </p>
        </div>
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
          <Button
            type="button"
            size="default"
            className="gap-2 rounded-xl px-5"
            disabled={!cargaHabilitada}
            onClick={() => inputRef.current?.click()}
          >
            <HugeiconsIcon icon={Upload01Icon} className="size-4" aria-hidden="true" />
            Elegir PDF (uno o varios)
          </Button>
          <Button
            type="button"
            variant="outline"
            size="default"
            className="gap-2 rounded-xl px-4"
            disabled={!cargaHabilitada}
            onClick={() => carpetaInputRef.current?.click()}
          >
            <HugeiconsIcon icon={Folder01Icon} className="size-4" aria-hidden="true" />
            Elegir carpeta
          </Button>
        </div>
        <div className="text-muted-foreground mt-1 flex flex-wrap items-center justify-center gap-1.5 text-[11px]">
          <span className="bg-muted/60 rounded-full px-2.5 py-0.5">Máx. {MAX_ARCHIVOS} PDF</span>
          <span className="bg-muted/60 rounded-full px-2.5 py-0.5">5 MB por archivo</span>
          <span className="bg-muted/60 rounded-full px-2.5 py-0.5">32 MB por carga</span>
          <span className="bg-muted/60 rounded-full px-2.5 py-0.5">Texto seleccionable</span>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        disabled={!cargaHabilitada}
        className="hidden"
        onChange={(evento) => {
          onIncorporarArchivos(Array.from(evento.target.files ?? []));
          evento.target.value = "";
        }}
      />
      <input
        ref={carpetaInputRef}
        type="file"
        multiple
        disabled={!cargaHabilitada}
        className="hidden"
        {...({ webkitdirectory: "", directory: "" } as Record<string, string>)}
        onChange={(evento) => {
          seleccionarDesdeCarpeta(evento.target.files);
          evento.target.value = "";
        }}
      />
    </div>
  );
}

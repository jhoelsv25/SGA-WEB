"use client";

import { useMemo, useState } from "react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ArchivoAsignadoPreview, VistaPreviaLibretas } from "../../types";
import {
  TablaValidacionLibretas,
  type AsignacionManualLocal,
  type FilaValidacionLibreta,
} from "./tabla-validacion-libretas";

export type { AsignacionManualLocal };

type FiltroResultado = "todas" | "listas" | "revisar" | "otra_seccion";

interface ResultadoValidacionLibretasProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preview: VistaPreviaLibretas;
  asignadasVisibles: ArchivoAsignadoPreview[];
  manuales: Record<string, AsignacionManualLocal>;
  motivos: Record<string, string>;
  cargaHabilitada: boolean;
  publicando: boolean;
  onVerBoleta: (item: ArchivoAsignadoPreview) => void;
  onCambiarEstudiante: (nombreArchivo: string) => void;
  onExcluirArchivo: (nombreArchivo: string, limpiarManual: boolean) => void;
  onCambiarMotivo: (nombreArchivo: string, valor: string) => void;
  onPublicar: () => void;
}

export function ResultadoValidacionLibretas({
  open,
  onOpenChange,
  preview,
  asignadasVisibles,
  manuales,
  motivos,
  cargaHabilitada,
  publicando,
  onVerBoleta,
  onCambiarEstudiante,
  onExcluirArchivo,
  onCambiarMotivo,
  onPublicar,
}: ResultadoValidacionLibretasProps) {
  const [filtro, setFiltro] = useState<FiltroResultado>("todas");
  const [busqueda, setBusqueda] = useState("");

  const filas = useMemo<FilaValidacionLibreta[]>(() => {
    const lista: FilaValidacionLibreta[] = [];

    for (const item of asignadasVisibles) {
      const correccion = manuales[item.nombreArchivo];
      const estudianteCorregido = correccion
        ? preview.estudiantes.find((fila) => fila.matriculaId === correccion.matriculaId)
        : undefined;
      const nombreMostrado = estudianteCorregido?.nombreCompleto ?? item.nombreCompleto;
      const estadoMostrado = correccion ? (estudianteCorregido?.estado ?? null) : item.estado;
      lista.push({
        tipo: "asignada",
        nombreArchivo: item.nombreArchivo,
        busqueda: `${item.nombreArchivo} ${nombreMostrado}`.toLowerCase(),
        item,
        nombreMostrado,
        estadoMostrado,
        correccion,
        porOcr: item.metodoReconocimiento === "ocr",
      });
    }

    for (const item of preview.rechazadas ?? []) {
      lista.push({
        tipo: "rechazada",
        nombreArchivo: item.nombreArchivo,
        busqueda: `${item.nombreArchivo} ${item.mensaje}`.toLowerCase(),
        mensaje: item.mensaje,
      });
    }

    if (!preview.rechazadas) {
      for (const item of preview.sinReconocer) {
        const manual = manuales[item.nombreArchivo];
        const estudiante = preview.estudiantes.find(
          (fila) => fila.matriculaId === manual?.matriculaId,
        );
        lista.push({
          tipo: "sin_reconocer",
          nombreArchivo: item.nombreArchivo,
          busqueda:
            `${item.nombreArchivo} ${item.mensaje} ${estudiante?.nombreCompleto ?? ""}`.toLowerCase(),
          mensaje: item.mensaje,
          estudianteAsignado: estudiante?.nombreCompleto,
        });
      }
    }

    for (const item of preview.otraSeccion) {
      lista.push({
        tipo: "otra_seccion",
        nombreArchivo: item.nombreArchivo,
        busqueda: `${item.nombreArchivo} ${item.mensaje}`.toLowerCase(),
        mensaje: item.mensaje,
      });
    }

    return lista;
  }, [asignadasVisibles, manuales, preview]);

  const conteos = useMemo(() => {
    const listas = asignadasVisibles.length;
    const revisar =
      (preview.rechazadas?.length ?? 0) + (preview.rechazadas ? 0 : preview.sinReconocer.length);
    const otraSeccion = preview.otraSeccion.length;
    return { todas: listas + revisar + otraSeccion, listas, revisar, otraSeccion };
  }, [asignadasVisibles.length, preview]);

  const filasFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return filas.filter((fila) => {
      if (filtro === "listas" && fila.tipo !== "asignada") return false;
      if (filtro === "revisar" && fila.tipo !== "rechazada" && fila.tipo !== "sin_reconocer") {
        return false;
      }
      if (filtro === "otra_seccion" && fila.tipo !== "otra_seccion") return false;
      if (q && !fila.busqueda.includes(q)) return false;
      return true;
    });
  }, [filas, filtro, busqueda]);

  const totalManualesExtra = Object.keys(manuales).filter(
    (nombre) => !asignadasVisibles.some((item) => item.nombreArchivo === nombre),
  ).length;
  const totalPublicables = asignadasVisibles.length + totalManualesExtra;

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Resultado de validación de libretas"
      description={preview.mensaje}
      size="5xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "todas", label: "Todas", count: conteos.todas },
                { id: "listas", label: "Listas", count: conteos.listas },
                { id: "revisar", label: "Para revisar", count: conteos.revisar },
                { id: "otra_seccion", label: "Otra sección", count: conteos.otraSeccion },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFiltro(tab.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  filtro === tab.id
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "bg-muted/60 text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                    filtro === tab.id ? "bg-black/20" : "bg-background/70"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <HugeiconsIcon
              icon={Search01Icon}
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2"
            />
            <Input
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
              placeholder="Buscar archivo o estudiante…"
              className="h-8.5 rounded-xl pl-8.5 text-xs"
            />
          </div>
        </div>

        <TablaValidacionLibretas
          filas={filasFiltradas}
          motivos={motivos}
          onVerBoleta={onVerBoleta}
          onCambiarEstudiante={onCambiarEstudiante}
          onExcluirArchivo={onExcluirArchivo}
          onCambiarMotivo={onCambiarMotivo}
        />

        <div className="border-border/60 flex flex-wrap items-center justify-between gap-3 border-t pt-3">
          <p className="text-muted-foreground text-xs">
            <strong className="text-foreground">{totalPublicables}</strong> libreta(s) listas para
            publicar
            {conteos.revisar > 0 ? ` · ${conteos.revisar} para revisar` : ""}
            {conteos.otraSeccion > 0 ? ` · ${conteos.otraSeccion} de otra sección` : ""}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-xl"
              onClick={() => onOpenChange(false)}
            >
              Cerrar
            </Button>
            <Button
              type="button"
              size="sm"
              className="gap-1.5 rounded-xl px-4"
              disabled={!cargaHabilitada || publicando || totalPublicables === 0}
              onClick={onPublicar}
            >
              {publicando ? <Spinner className="size-3.5" /> : null}
              Procesar y publicar {totalPublicables} libreta(s)
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

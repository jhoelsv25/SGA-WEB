"use client";

import { useMemo, useState } from "react";
import {
  Delete02Icon,
  EyeIcon,
  File02Icon,
  Search01Icon,
  UserEdit01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ETIQUETA_ESTADO } from "../../constants";
import type { ArchivoAsignadoPreview, EstadoLibreta, VistaPreviaLibretas } from "../../types";

export interface AsignacionManualLocal {
  matriculaId: string;
  motivo: string;
}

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

type FilaTabla =
  | {
      tipo: "asignada";
      nombreArchivo: string;
      busqueda: string;
      item: ArchivoAsignadoPreview;
      nombreMostrado: string;
      estadoMostrado: EstadoLibreta | null;
      correccion?: AsignacionManualLocal;
      porOcr: boolean;
    }
  | {
      tipo: "rechazada";
      nombreArchivo: string;
      busqueda: string;
      mensaje: string;
    }
  | {
      tipo: "sin_reconocer";
      nombreArchivo: string;
      busqueda: string;
      mensaje: string;
      estudianteAsignado?: string;
    }
  | {
      tipo: "otra_seccion";
      nombreArchivo: string;
      busqueda: string;
      mensaje: string;
    };

function esReemplazo(estado: EstadoLibreta | null): boolean {
  return Boolean(estado && estado !== "pendiente");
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

  const filas = useMemo<FilaTabla[]>(() => {
    const lista: FilaTabla[] = [];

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
        {/* Filtros por estado + buscador */}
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

        {/* Tabla compacta con scroll para cargas masivas */}
        <div className="border-border/70 max-h-[52vh] overflow-auto rounded-xl border">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/60 text-muted-foreground border-border/60 sticky top-0 z-10 border-b text-[11px] font-semibold uppercase backdrop-blur-xs">
              <tr>
                <th className="px-3.5 py-2.5">Archivo PDF</th>
                <th className="px-3.5 py-2.5">Estudiante / Detalle</th>
                <th className="px-3.5 py-2.5">Estado</th>
                <th className="px-3.5 py-2.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-border/50 divide-y">
              {filasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-muted-foreground py-10 text-center text-xs">
                    No hay archivos que coincidan con el filtro seleccionado.
                  </td>
                </tr>
              ) : (
                filasFiltradas.map((fila) => (
                  <tr
                    key={`${fila.tipo}-${fila.nombreArchivo}`}
                    className="hover:bg-muted/20 align-top transition-colors"
                  >
                    <td className="max-w-[240px] px-3.5 py-2.5">
                      <div className="flex items-center gap-2">
                        <HugeiconsIcon icon={File02Icon} className="text-primary size-4 shrink-0" />
                        <span
                          className="text-foreground truncate font-medium"
                          title={fila.nombreArchivo}
                        >
                          {fila.nombreArchivo}
                        </span>
                      </div>
                    </td>

                    <td className="px-3.5 py-2.5">
                      {fila.tipo === "asignada" ? (
                        <div className="space-y-1.5">
                          <p className="text-foreground font-semibold">{fila.nombreMostrado}</p>
                          {!fila.correccion && esReemplazo(fila.item.estado) ? (
                            <Input
                              value={motivos[fila.nombreArchivo] ?? ""}
                              onChange={(evento) =>
                                onCambiarMotivo(fila.nombreArchivo, evento.target.value)
                              }
                              placeholder="Motivo del reemplazo *"
                              className="h-8 max-w-xs rounded-lg text-xs"
                            />
                          ) : null}
                        </div>
                      ) : fila.tipo === "sin_reconocer" ? (
                        <div className="space-y-0.5">
                          <p className="text-muted-foreground">{fila.mensaje}</p>
                          {fila.estudianteAsignado ? (
                            <p className="text-foreground font-semibold">
                              Asignado a: {fila.estudianteAsignado}
                            </p>
                          ) : null}
                        </div>
                      ) : (
                        <p className="text-muted-foreground">{fila.mensaje}</p>
                      )}
                    </td>

                    <td className="px-3.5 py-2.5 whitespace-nowrap">
                      <div className="flex flex-wrap items-center gap-1">
                        {fila.tipo === "asignada" ? (
                          <>
                            <Badge
                              variant={
                                fila.estadoMostrado === "pendiente" || !fila.estadoMostrado
                                  ? "secondary"
                                  : "warning"
                              }
                            >
                              {fila.estadoMostrado ? ETIQUETA_ESTADO[fila.estadoMostrado] : "Lista"}
                            </Badge>
                            {fila.correccion ? (
                              <Badge variant="outline">Manual</Badge>
                            ) : fila.porOcr ? (
                              <Badge variant="outline">OCR</Badge>
                            ) : null}
                          </>
                        ) : fila.tipo === "rechazada" ? (
                          <Badge variant="destructive">Para revisar</Badge>
                        ) : fila.tipo === "sin_reconocer" ? (
                          <Badge variant={fila.estudianteAsignado ? "secondary" : "warning"}>
                            {fila.estudianteAsignado ? "Asignado" : "Sin reconocer"}
                          </Badge>
                        ) : (
                          <Badge variant="outline">Otra sección</Badge>
                        )}
                      </div>
                    </td>

                    <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1">
                        {fila.tipo === "asignada" &&
                        fila.item.metodoReconocimiento === "contenido" ? (
                          <>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 gap-1 rounded-lg px-2 text-xs"
                              onClick={() => onVerBoleta(fila.item)}
                            >
                              <HugeiconsIcon icon={EyeIcon} className="size-3.5" />
                              Boleta
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              className="text-muted-foreground hover:text-destructive size-7 rounded-lg"
                              title="Quitar de esta carga"
                              onClick={() => onExcluirArchivo(fila.nombreArchivo, false)}
                            >
                              <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
                            </Button>
                          </>
                        ) : null}

                        {fila.tipo === "asignada" && fila.porOcr ? (
                          <>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 gap-1 rounded-lg px-2 text-xs"
                              onClick={() => onCambiarEstudiante(fila.nombreArchivo)}
                            >
                              <HugeiconsIcon icon={UserEdit01Icon} className="size-3.5" />
                              Cambiar
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              className="text-muted-foreground hover:text-destructive size-7 rounded-lg"
                              title="Quitar de esta carga"
                              onClick={() => onExcluirArchivo(fila.nombreArchivo, true)}
                            >
                              <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
                            </Button>
                          </>
                        ) : null}

                        {fila.tipo === "sin_reconocer" ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 gap-1 rounded-lg px-2 text-xs"
                            onClick={() => onCambiarEstudiante(fila.nombreArchivo)}
                          >
                            <HugeiconsIcon icon={UserEdit01Icon} className="size-3.5" />
                            Asignar
                          </Button>
                        ) : null}

                        {fila.tipo === "rechazada" || fila.tipo === "otra_seccion" ? (
                          <span className="text-muted-foreground/60 text-[11px]">—</span>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pie del modal con resumen y botón de publicación */}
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

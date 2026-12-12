"use client";

import { Delete02Icon, EyeIcon, File02Icon, UserEdit01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ETIQUETA_ESTADO } from "../../constants";
import type { ArchivoAsignadoPreview, EstadoLibreta } from "../../types";

export interface AsignacionManualLocal {
  matriculaId: string;
  motivo: string;
}

export type FilaValidacionLibreta =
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

interface TablaValidacionLibretasProps {
  filas: FilaValidacionLibreta[];
  motivos: Record<string, string>;
  onVerBoleta: (item: ArchivoAsignadoPreview) => void;
  onCambiarEstudiante: (nombreArchivo: string) => void;
  onExcluirArchivo: (nombreArchivo: string, limpiarManual: boolean) => void;
  onCambiarMotivo: (nombreArchivo: string, valor: string) => void;
}

function esReemplazo(estado: EstadoLibreta | null): boolean {
  return Boolean(estado && estado !== "pendiente");
}

export function TablaValidacionLibretas({
  filas,
  motivos,
  onVerBoleta,
  onCambiarEstudiante,
  onExcluirArchivo,
  onCambiarMotivo,
}: TablaValidacionLibretasProps) {
  return (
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
          {filas.length === 0 ? (
            <tr>
              <td colSpan={4} className="text-muted-foreground py-10 text-center text-xs">
                No hay archivos que coincidan con el filtro seleccionado.
              </td>
            </tr>
          ) : (
            filas.map((fila) => (
              <tr
                key={`${fila.tipo}-${fila.nombreArchivo}`}
                className="hover:bg-muted/20 align-top transition-colors"
              >
                <td className="max-w-60 px-3.5 py-2.5">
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
                    {fila.tipo === "asignada" && fila.item.metodoReconocimiento === "contenido" ? (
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
  );
}

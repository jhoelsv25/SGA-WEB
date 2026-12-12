"use client";

import { Spinner } from "@/components/common/spinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ETIQUETA_ESTADO } from "../../constants";
import type { ArchivoAsignadoPreview, EstadoLibreta, VistaPreviaLibretas } from "../../types";

export interface AsignacionManualLocal {
  matriculaId: string;
  motivo: string;
}

interface ResultadoValidacionLibretasProps {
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

function esReemplazo(estado: EstadoLibreta | null): boolean {
  return Boolean(estado && estado !== "pendiente");
}

export function ResultadoValidacionLibretas({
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
  const totalManualesExtra = Object.keys(manuales).filter(
    (nombre) => !asignadasVisibles.some((item) => item.nombreArchivo === nombre),
  ).length;
  const totalPublicables = asignadasVisibles.length + totalManualesExtra;

  return (
    <div className="border-border/70 bg-card space-y-5 rounded-2xl border p-5 shadow-xs">
      <p className="text-foreground text-sm font-semibold">{preview.mensaje}</p>

      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Asignadas</h3>
        {asignadasVisibles.length === 0 ? (
          <p className="text-muted-foreground text-xs">
            Ningún archivo coincidió con un estudiante de la sección.
          </p>
        ) : (
          <ul className="space-y-2">
            {asignadasVisibles.map((item) => {
              const correccion = manuales[item.nombreArchivo];
              const estudianteCorregido = correccion
                ? preview.estudiantes.find((fila) => fila.matriculaId === correccion.matriculaId)
                : undefined;
              const nombreMostrado = estudianteCorregido?.nombreCompleto ?? item.nombreCompleto;
              const estadoMostrado = correccion
                ? (estudianteCorregido?.estado ?? null)
                : item.estado;
              const porOcr = item.metodoReconocimiento === "ocr";
              return (
                <li
                  key={item.nombreArchivo}
                  className="border-border/70 bg-muted/15 rounded-xl border p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium">
                      {item.nombreArchivo} ·{" "}
                      <span className="text-muted-foreground font-normal">{nombreMostrado}</span>
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {correccion ? (
                        <Badge variant="outline">Corregido manualmente</Badge>
                      ) : porOcr ? (
                        <Badge variant="outline">Detectado por OCR</Badge>
                      ) : null}
                      <Badge
                        variant={
                          estadoMostrado === "pendiente" || !estadoMostrado
                            ? "secondary"
                            : "warning"
                        }
                      >
                        {estadoMostrado ? ETIQUETA_ESTADO[estadoMostrado] : "Pendiente"}
                      </Badge>
                    </div>
                  </div>
                  {item.metodoReconocimiento === "contenido" ? (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-lg"
                        onClick={() => onVerBoleta(item)}
                      >
                        Ver boleta
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="rounded-lg"
                        onClick={() => onExcluirArchivo(item.nombreArchivo, false)}
                      >
                        Quitar
                      </Button>
                    </div>
                  ) : null}
                  {porOcr ? (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-lg"
                        onClick={() => onCambiarEstudiante(item.nombreArchivo)}
                      >
                        Cambiar estudiante
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="rounded-lg"
                        onClick={() => onExcluirArchivo(item.nombreArchivo, true)}
                      >
                        Quitar
                      </Button>
                    </div>
                  ) : null}
                  {!correccion && esReemplazo(item.estado) ? (
                    <div className="mt-3 space-y-1.5">
                      <Label className="text-xs font-medium">Motivo del reemplazo *</Label>
                      <Input
                        value={motivos[item.nombreArchivo] ?? ""}
                        onChange={(evento) =>
                          onCambiarMotivo(item.nombreArchivo, evento.target.value)
                        }
                        placeholder="Por qué se reemplaza"
                      />
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {preview.rechazadas?.length ? (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold">Para revisar</h3>
          <ul className="space-y-2">
            {preview.rechazadas.map((item) => (
              <li
                key={item.nombreArchivo}
                className="border-border/70 bg-muted/15 rounded-xl border p-3"
              >
                <p className="text-sm font-medium">{item.nombreArchivo}</p>
                <p className="text-muted-foreground text-xs">{item.mensaje}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {!preview.rechazadas ? (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold">Sin reconocer</h3>
          {preview.sinReconocer.length === 0 ? (
            <p className="text-muted-foreground text-xs">
              Todos los archivos de esta sección fueron reconocidos.
            </p>
          ) : (
            <ul className="space-y-2">
              {preview.sinReconocer.map((item) => {
                const manual = manuales[item.nombreArchivo];
                const estudiante = preview.estudiantes.find(
                  (fila) => fila.matriculaId === manual?.matriculaId,
                );
                return (
                  <li
                    key={item.nombreArchivo}
                    className="border-border/70 bg-muted/15 rounded-xl border p-3"
                  >
                    <p className="text-sm font-medium">{item.nombreArchivo}</p>
                    <p className="text-muted-foreground text-xs">{item.mensaje}</p>
                    {estudiante ? (
                      <p className="mt-1 text-xs">Asignado a {estudiante.nombreCompleto}</p>
                    ) : null}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="mt-2 rounded-lg"
                      onClick={() => onCambiarEstudiante(item.nombreArchivo)}
                    >
                      Asignar estudiante
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : null}

      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Otra sección</h3>
        {preview.otraSeccion.length === 0 ? (
          <p className="text-muted-foreground text-xs">Ningún archivo pertenece a otra sección.</p>
        ) : (
          <ul className="space-y-2">
            {preview.otraSeccion.map((item) => (
              <li
                key={item.nombreArchivo}
                className="border-border/70 bg-muted/15 rounded-xl border p-3"
              >
                <p className="text-sm font-medium">{item.nombreArchivo}</p>
                <p className="text-muted-foreground text-xs">{item.mensaje}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex justify-end pt-1">
        <Button
          type="button"
          className="gap-1.5 rounded-xl px-5"
          disabled={!cargaHabilitada || publicando || totalPublicables === 0}
          onClick={onPublicar}
        >
          {publicando ? <Spinner className="size-3.5" /> : null}
          Procesar y publicar {totalPublicables} libreta(s)
        </Button>
      </div>
    </div>
  );
}

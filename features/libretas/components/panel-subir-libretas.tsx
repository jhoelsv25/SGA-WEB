"use client";

import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Upload01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { SelectOption } from "@/components/common/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/common/spinner";
import { MAX_ARCHIVOS, MAX_BYTES_PDF, ETIQUETA_ESTADO, tituloBimestre } from "../constants";
import { ModalAsignarArchivo } from "./modals";
import { ModalVistaPreviaLibreta } from "./modals/modal-vista-previa-libreta";
import { usePublicarLibretasMutation, useVistaPreviaLibretasMutation } from "../hooks";
import type {
  ArchivoAsignadoPreview,
  AsignacionManual,
  ContextoLibretas,
  EstadoLibreta,
} from "../types";

const MAX_BYTES_CARGA = 32 * 1024 * 1024;

const MENSAJE_INVALIDO = "Solo se aceptan archivos PDF de hasta 5 MB.";
const MENSAJE_DEMASIADOS = "Puede subir hasta 50 archivos por carga.";
const MENSAJE_SIN_SECCION = "Primero elija la sección.";

function esReemplazo(estado: EstadoLibreta | null): boolean {
  return Boolean(estado && estado !== "pendiente");
}

export function PanelSubirLibretas({
  contexto,
  onProgramar,
}: {
  contexto: ContextoLibretas;
  onProgramar: (periodo: ContextoLibretas["periodos"][number]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { periodos } = contexto;
  const [seccionId, setSeccionId] = useState("");
  const [periodoElegido, setPeriodoElegido] = useState("");
  const periodoActual =
    periodos.find((periodo) => periodo.id === periodoElegido) ??
    periodos.find((periodo) => periodo.vigente) ??
    periodos.findLast((periodo) => periodo.programada) ??
    periodos[0];
  const periodoId = periodoActual?.id ?? "";
  const cargaHabilitada = Boolean(seccionId && periodoActual?.programada);
  const [archivos, setArchivos] = useState<File[]>([]);
  const [arrastrando, setArrastrando] = useState(false);
  const [manuales, setManuales] = useState<Record<string, { matriculaId: string; motivo: string }>>(
    {},
  );
  const [motivos, setMotivos] = useState<Record<string, string>>({});
  const [excluidos, setExcluidos] = useState<string[]>([]);
  const [archivoManual, setArchivoManual] = useState<string | null>(null);
  const [boleta, setBoleta] = useState<ArchivoAsignadoPreview | null>(null);
  const vista = useVistaPreviaLibretasMutation();
  const publicar = usePublicarLibretasMutation(() => {
    setArchivos([]);
    setManuales({});
    setMotivos({});
    setExcluidos([]);
    vista.reset();
  });

  const preview = vista.data;

  const asignadasVisibles = useMemo(() => {
    if (!preview) return [];
    const excluidosSet = new Set(excluidos);
    return preview.asignadas.filter((item) => !excluidosSet.has(item.nombreArchivo));
  }, [preview, excluidos]);

  const asignaciones = useMemo(() => {
    if (!preview) return [];
    const lista: AsignacionManual[] = [];
    const yaIncluidos = new Set<string>();
    for (const item of asignadasVisibles) {
      const correccion = manuales[item.nombreArchivo];
      if (correccion) {
        lista.push({
          nombreArchivo: item.nombreArchivo,
          matriculaId: correccion.matriculaId,
          motivo: correccion.motivo || undefined,
        });
        yaIncluidos.add(item.nombreArchivo);
        continue;
      }
      const reemplazo = esReemplazo(item.estado);
      const porOcr = item.metodoReconocimiento === "ocr";
      if (!reemplazo && !porOcr) continue;
      const motivo = reemplazo ? (motivos[item.nombreArchivo] ?? "").trim() : undefined;
      lista.push({
        nombreArchivo: item.nombreArchivo,
        matriculaId: item.matriculaId,
        motivo,
        origen: porOcr ? "ocr" : undefined,
      });
      yaIncluidos.add(item.nombreArchivo);
    }
    for (const [nombreArchivo, manual] of Object.entries(manuales)) {
      if (yaIncluidos.has(nombreArchivo)) continue;
      lista.push({
        nombreArchivo,
        matriculaId: manual.matriculaId,
        motivo: manual.motivo || undefined,
      });
    }
    return lista;
  }, [preview, asignadasVisibles, motivos, manuales]);

  function incorporar(entrantes: File[]) {
    // Sin sección no se sabe de quién son las libretas
    if (!seccionId) {
      toast.warning(MENSAJE_SIN_SECCION);
      return;
    }
    if (!cargaHabilitada) return;
    if (archivos.length + entrantes.length > MAX_ARCHIVOS) {
      toast.error(MENSAJE_DEMASIADOS);
      return;
    }
    const siguientes = [...archivos];
    for (const archivo of entrantes) {
      const esPdf =
        archivo.type === "application/pdf" || archivo.name.toLowerCase().endsWith(".pdf");
      if (!esPdf || archivo.size > MAX_BYTES_PDF) {
        toast.error(MENSAJE_INVALIDO);
        continue;
      }
      if (
        siguientes.some((actual) => actual.name === archivo.name && actual.size === archivo.size)
      ) {
        continue;
      }
      siguientes.push(archivo);
    }
    if (siguientes.reduce((total, archivo) => total + archivo.size, 0) > MAX_BYTES_CARGA) {
      toast.error(
        "La carga completa puede pesar hasta 32 MB. Divide los PDF en cargas más pequeñas.",
      );
      return;
    }
    cambiarArchivos(siguientes);
  }

  /** Al cambiar los archivos hay que validar otra vez. */
  function cambiarArchivos(siguientes: File[]) {
    setArchivos(siguientes);
    setManuales({});
    setMotivos({});
    setExcluidos([]);
    vista.reset();
  }

  function publicarCarga() {
    if (!preview || !cargaHabilitada) return;
    const faltaMotivo = asignadasVisibles.some((item) => {
      if (manuales[item.nombreArchivo]) return false;
      return esReemplazo(item.estado) && !(motivos[item.nombreArchivo] ?? "").trim();
    });
    if (faltaMotivo) {
      toast.error("Indique el motivo del reemplazo.");
      return;
    }
    const manualesSinReconocer = Object.keys(manuales).filter(
      (nombre) => !asignadasVisibles.some((item) => item.nombreArchivo === nombre),
    );
    const publicables = asignadasVisibles.length + manualesSinReconocer.length;
    if (publicables === 0) {
      toast.error("No hay libretas asignadas para publicar.");
      return;
    }
    const nombresPublicables = new Set([
      ...asignadasVisibles.map(({ nombreArchivo }) => nombreArchivo),
      ...manualesSinReconocer,
    ]);
    const archivosAPublicar = archivos.filter((archivo) => nombresPublicables.has(archivo.name));
    publicar.mutate({ seccionId, periodoId, archivos: archivosAPublicar, asignaciones });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium">Sección</Label>
          <SelectOption
            options={contexto.secciones.map((seccion) => ({
              value: seccion.id,
              label: `${seccion.gradoNombre} ${seccion.nombre}`,
            }))}
            value={seccionId || undefined}
            onSelect={(valor) => {
              setSeccionId(valor);
              cambiarArchivos(archivos);
            }}
            placeholder="Elige la sección"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium">Periodo</Label>
          <SelectOption
            options={periodos.map((periodo) => ({
              value: periodo.id,
              label: tituloBimestre(periodo.nombre),
              description: periodo.programada ? undefined : "Sin fecha límite",
            }))}
            value={periodoId || undefined}
            onSelect={(valor) => {
              setPeriodoElegido(valor);
              cambiarArchivos(archivos);
            }}
            placeholder="Elige el periodo"
            emptyMessage="Este año académico no tiene periodos configurados"
          />
        </div>
      </div>

      {periodoActual && !periodoActual.programada && (
        <div className="flex flex-wrap items-center gap-2" role="status">
          <p className="text-warning-text text-sm">
            {contexto.puedeProgramar
              ? "Fija la fecha límite del periodo para habilitar la carga."
              : "Pide a un responsable que configure la fecha límite del periodo."}
          </p>
          {contexto.puedeProgramar && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onProgramar(periodoActual)}
            >
              Fijar fecha límite
            </Button>
          )}
        </div>
      )}

      <ol className="grid gap-2 sm:grid-cols-2" aria-label="Pasos de la carga">
        {["Cargar y validar", "Procesar y publicar"].map((paso, indice) => {
          const activo = indice === (preview ? 1 : 0);
          return (
            <li
              key={paso}
              aria-current={activo ? "step" : undefined}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium ${activo ? "border-primary bg-primary/5 text-foreground" : "text-muted-foreground border-border"}`}
            >
              <span className="bg-muted flex size-6 items-center justify-center rounded-full text-xs font-bold">
                {indice + 1}
              </span>
              {paso}
            </li>
          );
        })}
      </ol>

      <div
        className={`flex w-full flex-col items-center gap-3 rounded-xl border-2 border-dashed px-4 py-8 text-center ${arrastrando ? "border-primary bg-primary/5" : "border-border"} ${seccionId ? "" : "bg-muted/30"}`}
        onDragOver={(evento) => {
          // Se evita siempre que el navegador abra el archivo soltado
          evento.preventDefault();
          setArrastrando(cargaHabilitada);
        }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={(evento) => {
          evento.preventDefault();
          setArrastrando(false);
          incorporar(Array.from(evento.dataTransfer.files));
        }}
      >
        <Button
          type="button"
          size="lg"
          className="gap-2"
          disabled={!cargaHabilitada}
          onClick={() => inputRef.current?.click()}
        >
          <HugeiconsIcon icon={Upload01Icon} className="size-5" aria-hidden="true" />
          Elegir PDF (uno o varios)
        </Button>
        {cargaHabilitada ? (
          <span className="text-sm">o arrastra aquí todos los archivos para una carga masiva</span>
        ) : (
          <span className="text-warning-text text-sm font-medium" role="status">
            {contexto.secciones.length === 0
              ? "No tiene secciones asignadas para subir libretas."
              : !seccionId
                ? "Elija la sección para poder subir las libretas."
                : !periodoId
                  ? "Configure los periodos en Año académico."
                  : null}
          </span>
        )}
        <span className="text-muted-foreground text-xs">
          Hasta {MAX_ARCHIVOS} PDF con texto seleccionable, 5 MB por archivo y 32 MB por carga. SGA
          identifica al estudiante por el código impreso.
        </span>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        disabled={!cargaHabilitada}
        className="hidden"
        onChange={(evento) => {
          incorporar(Array.from(evento.target.files ?? []));
          evento.target.value = "";
        }}
      />

      {archivos.length > 0 ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium">{archivos.length} archivo(s) elegidos</p>
            <div className="flex gap-2">
              <Button type="button" variant="ghost" onClick={() => cambiarArchivos([])}>
                Quitar todos
              </Button>
              <Button
                type="button"
                variant={preview ? "outline" : "default"}
                disabled={!cargaHabilitada || vista.isPending}
                onClick={() => vista.mutate({ seccionId, periodoId, archivos })}
              >
                {vista.isPending ? <Spinner className="size-3.5" /> : null}
                {vista.isPending ? "Validando…" : "Validar archivos"}
              </Button>
            </div>
          </div>
          {!cargaHabilitada ? (
            <p className="text-warning-text text-xs" role="status">
              Elige la sección y un periodo con fecha límite para validar.
            </p>
          ) : null}
          <ul className="divide-border max-h-48 divide-y overflow-y-auto rounded-lg border">
            {archivos.map((archivo) => (
              <li
                key={`${archivo.name}-${archivo.size}`}
                className="flex items-center justify-between gap-2 px-3 py-1.5 text-sm"
              >
                <span className="min-w-0 truncate">{archivo.name}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Quitar ${archivo.name}`}
                  onClick={() => cambiarArchivos(archivos.filter((a) => a !== archivo))}
                >
                  Quitar
                </Button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {preview ? (
        <div className="space-y-4">
          <p className="text-sm font-medium">{preview.mensaje}</p>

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
                    ? preview.estudiantes.find(
                        (fila) => fila.matriculaId === correccion.matriculaId,
                      )
                    : undefined;
                  const nombreMostrado = estudianteCorregido?.nombreCompleto ?? item.nombreCompleto;
                  const estadoMostrado = correccion
                    ? (estudianteCorregido?.estado ?? null)
                    : item.estado;
                  const porOcr = item.metodoReconocimiento === "ocr";
                  return (
                    <li key={item.nombreArchivo} className="rounded-lg border p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm">
                          {item.nombreArchivo} · {nombreMostrado}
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
                        <div className="mt-2 flex flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setBoleta(item)}
                          >
                            Ver boleta
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setExcluidos((actual) => [...actual, item.nombreArchivo])
                            }
                          >
                            Quitar
                          </Button>
                        </div>
                      ) : null}
                      {porOcr ? (
                        <div className="mt-2 flex flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setArchivoManual(item.nombreArchivo)}
                          >
                            Cambiar estudiante
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setExcluidos((actual) => [...actual, item.nombreArchivo]);
                              setManuales((actual) => {
                                const copia = { ...actual };
                                delete copia[item.nombreArchivo];
                                return copia;
                              });
                            }}
                          >
                            Quitar
                          </Button>
                        </div>
                      ) : null}
                      {!correccion && esReemplazo(item.estado) ? (
                        <div className="mt-2 space-y-1.5">
                          <Label className="text-sm font-medium">Motivo del reemplazo *</Label>
                          <Input
                            value={motivos[item.nombreArchivo] ?? ""}
                            onChange={(evento) =>
                              setMotivos((actual) => ({
                                ...actual,
                                [item.nombreArchivo]: evento.target.value,
                              }))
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
                  <li key={item.nombreArchivo} className="rounded-lg border p-3">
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
                      <li key={item.nombreArchivo} className="rounded-lg border p-3">
                        <p className="text-sm font-medium">{item.nombreArchivo}</p>
                        <p className="text-muted-foreground text-xs">{item.mensaje}</p>
                        {estudiante ? (
                          <p className="mt-1 text-xs">Asignado a {estudiante.nombreCompleto}</p>
                        ) : null}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="mt-2"
                          onClick={() => setArchivoManual(item.nombreArchivo)}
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
              <p className="text-muted-foreground text-xs">
                Ningún archivo pertenece a otra sección.
              </p>
            ) : (
              <ul className="space-y-2">
                {preview.otraSeccion.map((item) => (
                  <li key={item.nombreArchivo} className="rounded-lg border p-3">
                    <p className="text-sm font-medium">{item.nombreArchivo}</p>
                    <p className="text-muted-foreground text-xs">{item.mensaje}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="flex justify-end">
            <Button
              type="button"
              disabled={
                !cargaHabilitada ||
                publicar.isPending ||
                asignadasVisibles.length + Object.keys(manuales).length === 0
              }
              onClick={publicarCarga}
            >
              {publicar.isPending ? <Spinner className="size-3.5" /> : null}
              Procesar y publicar{" "}
              {asignadasVisibles.length +
                Object.keys(manuales).filter(
                  (nombre) => !asignadasVisibles.some((item) => item.nombreArchivo === nombre),
                ).length}{" "}
              libreta(s)
            </Button>
          </div>
        </div>
      ) : null}

      <ModalVistaPreviaLibreta
        archivo={archivos.find((archivo) => archivo.name === boleta?.nombreArchivo)}
        estudiante={boleta?.nombreCompleto}
        seccionId={seccionId}
        periodoId={periodoId}
        cerrar={() => setBoleta(null)}
      />

      <ModalAsignarArchivo
        open={Boolean(archivoManual)}
        onOpenChange={(abierto) => {
          if (!abierto) setArchivoManual(null);
        }}
        nombreArchivo={archivoManual ?? ""}
        estudiantes={preview?.estudiantes ?? []}
        onAsignar={(matriculaId, motivo) => {
          if (!archivoManual) return;
          setManuales((actual) => ({
            ...actual,
            [archivoManual]: { matriculaId, motivo },
          }));
        }}
      />
    </div>
  );
}

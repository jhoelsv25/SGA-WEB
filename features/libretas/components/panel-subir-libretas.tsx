"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { MAX_ARCHIVOS, MAX_BYTES_PDF } from "../constants";
import { usePublicarLibretasMutation, useVistaPreviaLibretasMutation } from "../hooks";
import type {
  ArchivoAsignadoPreview,
  AsignacionManual,
  ContextoLibretas,
  EstadoLibreta,
} from "../types";
import { ModalAsignarArchivo } from "./modals";
import { ModalVistaPreviaLibreta } from "./modals/modal-vista-previa-libreta";
import {
  ListaArchivosLibretas,
  ResultadoValidacionLibretas,
  ZonaCargaLibretas,
  type AsignacionManualLocal,
} from "./subir";

const MAX_BYTES_CARGA = 32 * 1024 * 1024;
const MENSAJE_INVALIDO = "Solo se aceptan archivos PDF de hasta 5 MB.";
const MENSAJE_DEMASIADOS = "Puede subir hasta 50 archivos por carga.";
const MENSAJE_SIN_SECCION = "Primero elija la sección.";

function esReemplazo(estado: EstadoLibreta | null): boolean {
  return Boolean(estado && estado !== "pendiente");
}

function normalizarNombre(nombre: string): string {
  return nombre.normalize("NFC");
}

export function PanelSubirLibretas({
  contexto,
  onProgramar,
}: {
  contexto: ContextoLibretas;
  onProgramar: (periodo: ContextoLibretas["periodos"][number]) => void;
}) {
  const { periodos } = contexto;
  const [seccionId, setSeccionId] = useState(() =>
    contexto.secciones.length === 1 ? (contexto.secciones[0]?.id ?? "") : "",
  );
  const [periodoElegido, setPeriodoElegido] = useState("");
  const periodoActual =
    periodos.find((periodo) => periodo.id === periodoElegido) ??
    periodos.find((periodo) => periodo.vigente) ??
    periodos.findLast((periodo) => periodo.programada) ??
    periodos[0];
  const periodoId = periodoActual?.id ?? "";
  const cargaHabilitada = Boolean(seccionId && periodoActual?.programada);

  const [archivos, setArchivos] = useState<File[]>([]);
  const [manuales, setManuales] = useState<Record<string, AsignacionManualLocal>>({});
  const [motivos, setMotivos] = useState<Record<string, string>>({});
  const [excluidos, setExcluidos] = useState<string[]>([]);
  const [archivoManual, setArchivoManual] = useState<string | null>(null);
  const [boleta, setBoleta] = useState<ArchivoAsignadoPreview | null>(null);
  const [modalResultadoAbierto, setModalResultadoAbierto] = useState(false);

  const vista = useVistaPreviaLibretasMutation();
  const publicar = usePublicarLibretasMutation(() => {
    setArchivos([]);
    setManuales({});
    setMotivos({});
    setExcluidos([]);
    setModalResultadoAbierto(false);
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

  /** Al cambiar los archivos hay que validar otra vez. */
  function cambiarArchivos(siguientes: File[]) {
    setArchivos(siguientes);
    setManuales({});
    setMotivos({});
    setExcluidos([]);
    setModalResultadoAbierto(false);
    vista.reset();
  }

  function incorporar(entrantes: File[]) {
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
    const nombresPublicables = new Set([
      ...asignadasVisibles.map((item) => normalizarNombre(item.nombreArchivo)),
      ...manualesSinReconocer.map(normalizarNombre),
    ]);
    const archivosAPublicar = archivos.filter((archivo) =>
      nombresPublicables.has(normalizarNombre(archivo.name)),
    );
    publicar.mutate({ seccionId, periodoId, archivos: archivosAPublicar, asignaciones });
  }

  const mensajeErrorVista =
    vista.isError && vista.error instanceof Error
      ? vista.error.message
      : vista.isError
        ? "No se pudo validar las libretas. Intenta nuevamente."
        : null;

  return (
    <div className="space-y-5">
      <ZonaCargaLibretas
        contexto={contexto}
        seccionId={seccionId}
        periodoId={periodoId}
        periodoActual={periodoActual}
        cargaHabilitada={cargaHabilitada}
        tienePreview={Boolean(preview)}
        onSeccionChange={(valor) => {
          setSeccionId(valor);
          cambiarArchivos(archivos);
        }}
        onPeriodoChange={(valor) => {
          setPeriodoElegido(valor);
          cambiarArchivos(archivos);
        }}
        onProgramar={onProgramar}
        onIncorporarArchivos={incorporar}
      />

      <ListaArchivosLibretas
        archivos={archivos}
        cargaHabilitada={cargaHabilitada}
        tienePreview={Boolean(preview)}
        validando={vista.isPending}
        mensajeError={mensajeErrorVista}
        onQuitarTodos={() => cambiarArchivos([])}
        onQuitarArchivo={(archivo) => cambiarArchivos(archivos.filter((a) => a !== archivo))}
        onValidar={() =>
          vista.mutate(
            { seccionId, periodoId, archivos },
            { onSuccess: () => setModalResultadoAbierto(true) },
          )
        }
      />

      {preview ? (
        <>
          <div className="border-primary/30 bg-primary/5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3">
            <p className="text-foreground text-sm font-medium">{preview.mensaje}</p>
            <Button
              type="button"
              size="sm"
              className="rounded-xl px-4"
              onClick={() => setModalResultadoAbierto(true)}
            >
              Revisar tabla y publicar
            </Button>
          </div>

          <ResultadoValidacionLibretas
            open={modalResultadoAbierto && !boleta && !archivoManual}
            onOpenChange={setModalResultadoAbierto}
            preview={preview}
            asignadasVisibles={asignadasVisibles}
            manuales={manuales}
            motivos={motivos}
            cargaHabilitada={cargaHabilitada}
            publicando={publicar.isPending}
            onVerBoleta={setBoleta}
            onCambiarEstudiante={setArchivoManual}
            onExcluirArchivo={(nombreArchivo, limpiarManual) => {
              setExcluidos((actual) => [...actual, nombreArchivo]);
              if (limpiarManual) {
                setManuales((actual) => {
                  const copia = { ...actual };
                  delete copia[nombreArchivo];
                  return copia;
                });
              }
            }}
            onCambiarMotivo={(nombreArchivo, valor) =>
              setMotivos((actual) => ({ ...actual, [nombreArchivo]: valor }))
            }
            onPublicar={publicarCarga}
          />
        </>
      ) : null}

      <ModalVistaPreviaLibreta
        archivo={
          boleta
            ? archivos.find(
                (archivo) =>
                  normalizarNombre(archivo.name) === normalizarNombre(boleta.nombreArchivo),
              )
            : undefined
        }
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

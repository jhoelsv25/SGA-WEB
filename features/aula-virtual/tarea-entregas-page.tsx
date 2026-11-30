"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { PageState } from "@/components/common/page-state";
import { CalificarEntregaForm } from "./components/forms/calificar-entrega-form";
import {
  calcularNotaConsolidada,
  EntregasResumenHeader,
  EntregasRosterPanel,
  FormCalificacionDirecta,
  SelectorIntentosEntrega,
  type EstudianteRoster,
  type FiltroEstadoEntregas,
} from "./components/entregas";
import { useAula, useDetalleTarea, useEntregasDeTarea, useLibroNotas } from "./hooks";
import type { Entrega } from "./types";

export function TareaEntregasPage({
  cursoSeccionId,
  tareaId,
}: {
  cursoSeccionId: string;
  tareaId: string;
}) {
  const {
    data: tarea,
    isLoading: cargandoTarea,
    error: errorTarea,
    refetch: refetchTarea,
  } = useDetalleTarea(tareaId);
  const {
    data: entregas = [],
    isLoading: cargandoEntregas,
    refetch: refetchEntregas,
  } = useEntregasDeTarea(tareaId);
  const { data: aula } = useAula(cursoSeccionId);
  const { data: libroNotas } = useLibroNotas(cursoSeccionId);

  const listaEstudiantesLibro = libroNotas?.estudiantes;

  const estudiantesRoster = React.useMemo<EstudianteRoster[]>(() => {
    const regla = tarea?.calculoNotaIntentos;

    const construirRegistro = (
      base: { matriculaId: string; estudianteId: string; codigo: string; nombre: string },
      intentosEst: Entrega[],
    ): EstudianteRoster => {
      const ordenados = [...intentosEst].sort((a, b) => a.intento - b.intento);
      const entrega =
        ordenados.find((i) => i.estado === "entregada") ?? ordenados[ordenados.length - 1] ?? null;
      const notaConsolidada = calcularNotaConsolidada(ordenados, regla);

      let estado: EstudianteRoster["estado"] = "sin_entregar";
      if (ordenados.some((i) => i.estado === "entregada")) {
        estado = "entregada";
      } else if (ordenados.some((i) => i.estado === "calificada")) {
        estado = "calificada";
      } else if (ordenados.some((i) => i.estado === "devuelta")) {
        estado = "devuelta";
      } else if (ordenados.length > 0) {
        estado = "entregada";
      }

      return {
        ...base,
        intentos: ordenados,
        entrega,
        notaConsolidada,
        estado,
      };
    };

    if (listaEstudiantesLibro && listaEstudiantesLibro.length > 0) {
      return listaEstudiantesLibro.map((est) => {
        const intentosEst = entregas.filter(
          (e) =>
            e.matriculaId === est.matriculaId ||
            (e.estudianteId && e.estudianteId === est.estudianteId) ||
            (e.codigo && est.codigo && e.codigo === est.codigo),
        );

        return construirRegistro(
          {
            matriculaId: est.matriculaId,
            estudianteId: est.estudianteId,
            codigo: est.codigo || "",
            nombre: est.estudianteNombre || "Estudiante",
          },
          intentosEst,
        );
      });
    }

    const mapa = new Map<string, Entrega[]>();
    for (const e of entregas) {
      const clave = e.matriculaId || e.estudianteId || e.id;
      const lista = mapa.get(clave) ?? [];
      lista.push(e);
      mapa.set(clave, lista);
    }

    return Array.from(mapa.values()).map((intentosEst) => {
      const primero = intentosEst[0];
      return construirRegistro(
        {
          matriculaId: primero.matriculaId,
          estudianteId: primero.estudianteId ?? primero.id,
          codigo: primero.codigo ?? "",
          nombre: primero.estudianteNombre ?? "Estudiante",
        },
        intentosEst,
      );
    });
  }, [listaEstudiantesLibro, entregas, tarea?.calculoNotaIntentos]);

  const [busqueda, setBusqueda] = React.useState("");
  const [filtroEstado, setFiltroEstado] = React.useState<FiltroEstadoEntregas>("todos");
  const [estudianteManualId, setEstudianteManualId] = React.useState<string | null>(null);
  const [intentoSeleccionadoPorEstudiante, setIntentoSeleccionadoPorEstudiante] = React.useState<
    Record<string, string>
  >({});

  const estudiantesFiltrados = React.useMemo(() => {
    return estudiantesRoster.filter((est) => {
      if (filtroEstado === "por_calificar" && est.estado !== "entregada") return false;
      if (filtroEstado === "calificados" && est.estado !== "calificada") return false;
      if (filtroEstado === "sin_entregar" && est.estado !== "sin_entregar") return false;

      if (!busqueda.trim()) return true;
      const q = busqueda.toLowerCase().trim();
      return est.nombre.toLowerCase().includes(q) || est.codigo.toLowerCase().includes(q);
    });
  }, [estudiantesRoster, filtroEstado, busqueda]);

  const estudianteSeleccionadoId = React.useMemo(() => {
    if (estudiantesFiltrados.length === 0) return "";
    if (
      estudianteManualId &&
      estudiantesFiltrados.some((e) => (e.estudianteId || e.matriculaId) === estudianteManualId)
    ) {
      return estudianteManualId;
    }
    const pendiente = estudiantesFiltrados.find((e) => e.estado === "entregada");
    const primero = pendiente ?? estudiantesFiltrados[0];
    return primero.estudianteId || primero.matriculaId;
  }, [estudiantesFiltrados, estudianteManualId]);

  const estudianteActualIndex = estudiantesFiltrados.findIndex(
    (e) => (e.estudianteId || e.matriculaId) === estudianteSeleccionadoId,
  );
  const estudianteActual = estudiantesFiltrados[estudianteActualIndex] ?? null;

  const entregaActiva = React.useMemo(() => {
    if (!estudianteActual || estudianteActual.intentos.length === 0) return null;
    const claveEst = estudianteActual.estudianteId || estudianteActual.matriculaId;
    const idManual = intentoSeleccionadoPorEstudiante[claveEst];
    if (idManual) {
      const encontrado = estudianteActual.intentos.find((i) => i.id === idManual);
      if (encontrado) return encontrado;
    }
    return estudianteActual.entrega ?? estudianteActual.intentos[0];
  }, [estudianteActual, intentoSeleccionadoPorEstudiante]);

  const irAlAnterior = () => {
    if (estudianteActualIndex > 0) {
      const prev = estudiantesFiltrados[estudianteActualIndex - 1];
      setEstudianteManualId(prev.estudianteId || prev.matriculaId);
    }
  };

  const irAlSiguiente = () => {
    if (estudianteActualIndex < estudiantesFiltrados.length - 1) {
      const next = estudiantesFiltrados[estudianteActualIndex + 1];
      setEstudianteManualId(next.estudianteId || next.matriculaId);
    }
  };

  const metricas = React.useMemo(() => {
    const total = estudiantesRoster.length;
    const entregadas = estudiantesRoster.filter((e) => e.intentos.length > 0).length;
    const calificadas = estudiantesRoster.filter((e) => e.estado === "calificada").length;
    const pendientes = estudiantesRoster.filter((e) => e.estado === "entregada").length;
    const sinEntregar = estudiantesRoster.filter((e) => e.estado === "sin_entregar").length;

    const notasValidas = estudiantesRoster
      .map((e) => e.notaConsolidada ?? e.entrega?.nota)
      .filter((n): n is number => typeof n === "number" && !isNaN(n));

    const promedio =
      notasValidas.length > 0
        ? notasValidas.reduce((a, b) => a + b, 0) / notasValidas.length
        : null;

    return { total, entregadas, calificadas, pendientes, sinEntregar, promedio };
  }, [estudiantesRoster]);

  const isLoading = cargandoTarea || cargandoEntregas;

  return (
    <div className="animate-in fade-in-50 space-y-6 pb-12 duration-300">
      <div className="flex items-center justify-between gap-4">
        <Button asChild variant="ghost" size="sm" className="gap-2 text-xs font-medium">
          <Link href={`/admin/aula-virtual/${cursoSeccionId}?tab=tareas`}>
            <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
            <span>Volver a Tareas del Aula</span>
          </Link>
        </Button>

        {aula && (
          <span className="text-muted-foreground hidden text-xs font-medium sm:inline">
            {aula.cursoNombre} · Sección {aula.seccionNombre}
          </span>
        )}
      </div>

      <PageState
        isLoading={isLoading}
        isError={Boolean(errorTarea)}
        error={errorTarea}
        onRetry={() => {
          void refetchTarea();
          void refetchEntregas();
        }}
        errorTitle="No se pudo cargar la tarea"
      >
        {tarea && (
          <>
            <EntregasResumenHeader tarea={tarea} metricas={metricas} />

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              <EntregasRosterPanel
                estudiantesFiltrados={estudiantesFiltrados}
                estudianteSeleccionadoId={estudianteSeleccionadoId}
                busqueda={busqueda}
                filtroEstado={filtroEstado}
                metricas={metricas}
                onBusquedaChange={setBusqueda}
                onFiltroEstadoChange={setFiltroEstado}
                onSeleccionarEstudiante={setEstudianteManualId}
              />

              <div className="bg-card space-y-4 rounded-2xl border p-5 shadow-xs lg:col-span-7 xl:col-span-8">
                <div className="border-border flex items-center justify-between border-b pb-4">
                  <div className="flex items-center gap-2">
                    <div className="bg-primary/10 text-primary flex size-9 items-center justify-center rounded-full text-xs font-bold">
                      {estudianteActual?.nombre.slice(0, 2).toUpperCase() || "AL"}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold">
                        {estudianteActual?.nombre || "Seleccione un estudiante"}
                      </h3>
                      {estudianteActual?.codigo && (
                        <p className="text-muted-foreground text-xs">
                          Código: {estudianteActual.codigo}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground hidden text-xs sm:inline">
                      {estudianteActualIndex >= 0
                        ? `${estudianteActualIndex + 1} de ${estudiantesFiltrados.length}`
                        : "—"}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="size-8"
                      onClick={irAlAnterior}
                      disabled={estudianteActualIndex <= 0}
                      title="Estudiante anterior"
                    >
                      <HugeiconsIcon icon={ArrowLeft01Icon} size={15} />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="size-8"
                      onClick={irAlSiguiente}
                      disabled={
                        estudianteActualIndex < 0 ||
                        estudianteActualIndex >= estudiantesFiltrados.length - 1
                      }
                      title="Estudiante siguiente"
                    >
                      <HugeiconsIcon icon={ArrowRight01Icon} size={15} />
                    </Button>
                  </div>
                </div>

                {!estudianteActual ? (
                  <div className="text-muted-foreground py-20 text-center text-sm">
                    Seleccione un estudiante de la lista izquierda para ver su entrega.
                  </div>
                ) : entregaActiva ? (
                  <div className="space-y-4 pt-2">
                    <SelectorIntentosEntrega
                      intentos={estudianteActual.intentos}
                      entregaActivaId={entregaActiva.id}
                      notaConsolidada={estudianteActual.notaConsolidada}
                      calculoNotaIntentos={tarea.calculoNotaIntentos}
                      onSeleccionarIntento={(entregaId) => {
                        const claveEst =
                          estudianteActual.estudianteId || estudianteActual.matriculaId;
                        setIntentoSeleccionadoPorEstudiante((prev) => ({
                          ...prev,
                          [claveEst]: entregaId,
                        }));
                      }}
                    />

                    <CalificarEntregaForm
                      key={entregaActiva.id}
                      entrega={entregaActiva}
                      tarea={tarea}
                      onCancel={() => {}}
                      onSuccess={() => {
                        void refetchEntregas();
                      }}
                      onSiguiente={
                        estudianteActualIndex < estudiantesFiltrados.length - 1
                          ? irAlSiguiente
                          : undefined
                      }
                    />
                  </div>
                ) : (
                  <FormCalificacionDirecta
                    key={estudianteActual.matriculaId || estudianteActual.estudianteId}
                    tareaId={tarea.id}
                    matriculaId={estudianteActual.matriculaId}
                    estudianteNombre={estudianteActual.nombre}
                    onSuccess={() => {
                      void refetchEntregas();
                    }}
                    onSiguiente={
                      estudianteActualIndex < estudiantesFiltrados.length - 1
                        ? irAlSiguiente
                        : undefined
                    }
                  />
                )}
              </div>
            </div>
          </>
        )}
      </PageState>
    </div>
  );
}

"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Task01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/empty-state";
import { PageState } from "@/components/common/page-state";
import {
  useCerrarTarea,
  useEliminarTarea,
  usePublicarTarea,
  useRegistrarActividad,
  useTareas,
} from "../../hooks";
import type { RecursoActividadTarget } from "../modals/actividad-recurso-modal";
import type { Tarea, Unidad } from "../../types";
import { TareaCard, TareasFiltros, TareasModales } from "./tareas";

export function TareasTab({
  cursoSeccionId,
  periodoId,
  puedeAdministrar,
  unidades = [],
  initialTareaId,
  soloLectura = false,
  estudianteId,
}: {
  cursoSeccionId: string;
  periodoId?: string;
  puedeAdministrar: boolean;
  unidades?: Unidad[];
  initialTareaId?: string;
  soloLectura?: boolean;
  estudianteId?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const {
    data: tareas = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useTareas(cursoSeccionId, periodoId, estudianteId);

  const publicar = usePublicarTarea();
  const cerrar = useCerrarTarea();
  const eliminar = useEliminarTarea();
  const registrarActividad = useRegistrarActividad();

  // Filtros
  const [ahoraMs] = React.useState(() => Date.now());
  const [busqueda, setBusqueda] = React.useState("");
  const [tipoFiltro, setTipoFiltro] = React.useState("todos");
  const [estadoFiltro, setEstadoFiltro] = React.useState("todos");

  // Estados de modales y diálogos
  const [modalTarea, setModalTarea] = React.useState<{
    abierto: boolean;
    tarea?: Tarea | null;
  }>({ abierto: false, tarea: null });

  const [modalEntregas, setModalEntregas] = React.useState<{
    abierto: boolean;
    tarea: Tarea | null;
  }>({ abierto: false, tarea: null });

  const [modalResolver, setModalResolver] = React.useState<{
    abierto: boolean;
    tareaId: string | null;
  }>({ abierto: false, tareaId: null });

  const [tareaAEliminar, setTareaAEliminar] = React.useState<Tarea | null>(null);
  const [tareaACerrar, setTareaACerrar] = React.useState<{
    tarea: Tarea;
    asignarCero: boolean;
  } | null>(null);
  const [recursoActividad, setRecursoActividad] = React.useState<RecursoActividadTarget | null>(
    null,
  );

  const tareaIdDesdeUrl = !puedeAdministrar ? (initialTareaId ?? null) : null;
  const modalResolverAbierto = modalResolver.abierto || Boolean(tareaIdDesdeUrl);
  const tareaIdModalResolver = modalResolver.abierto ? modalResolver.tareaId : tareaIdDesdeUrl;

  const handleCerrarModalResolver = React.useCallback(
    (abierto: boolean) => {
      setModalResolver((prev) => ({ abierto, tareaId: abierto ? prev.tareaId : null }));
      if (!abierto && searchParams.has("tareaId")) {
        const params = new URLSearchParams(searchParams.toString());
        params.delete("tareaId");
        params.delete("alerta");
        const qs = params.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      }
    },
    [pathname, router, searchParams],
  );

  const tareasFiltradas = React.useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return tareas.filter((t) => {
      if (tipoFiltro !== "todos" && t.tipo !== tipoFiltro) return false;
      if (estadoFiltro !== "todos" && t.estado !== estadoFiltro) return false;
      if (q && !t.titulo.toLowerCase().includes(q) && !t.instrucciones?.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [tareas, tipoFiltro, estadoFiltro, busqueda]);

  const handleAbrirEstudiante = React.useCallback(
    (tarea: Tarea) => {
      if (!soloLectura) {
        registrarActividad.mutate({ tareaId: tarea.id, accion: "abrio" });
      }
      setModalResolver({ abierto: true, tareaId: tarea.id });
    },
    [registrarActividad, soloLectura],
  );

  return (
    <div className="space-y-5">
      <TareasFiltros
        busqueda={busqueda}
        onBusquedaChange={setBusqueda}
        tipoFiltro={tipoFiltro}
        onTipoFiltroChange={setTipoFiltro}
        estadoFiltro={estadoFiltro}
        onEstadoFiltroChange={setEstadoFiltro}
        puedeAdministrar={puedeAdministrar}
        onNuevaEvaluacion={() => setModalTarea({ abierto: true, tarea: null })}
      />

      <PageState
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => void refetch()}
        errorTitle="No se pudieron cargar las tareas"
      >
        {tareasFiltradas.length === 0 ? (
          <EmptyState
            title={
              tareas.length === 0
                ? "No hay tareas ni evaluaciones"
                : "No se encontraron coincidencias"
            }
            description={
              tareas.length === 0
                ? puedeAdministrar
                  ? "Crea trabajos, proyectos, cuestionarios o exámenes para evaluar a los estudiantes."
                  : "El docente aún no ha publicado actividades evaluativas en este curso."
                : "Prueba ajustando los filtros de búsqueda."
            }
            icon={Task01Icon}
            action={
              puedeAdministrar && tareas.length === 0 ? (
                <Button
                  type="button"
                  onClick={() => setModalTarea({ abierto: true, tarea: null })}
                  className="gap-2"
                >
                  <HugeiconsIcon icon={Add01Icon} size={16} />
                  Crear primera tarea
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="space-y-3">
            {tareasFiltradas.map((tarea) => (
              <TareaCard
                key={tarea.id}
                tarea={tarea}
                ahoraMs={ahoraMs}
                puedeAdministrar={puedeAdministrar}
                soloLectura={soloLectura}
                publicando={publicar.isPending}
                cerrando={cerrar.isPending}
                onVerEntregas={(t) =>
                  router.push(`/admin/aula-virtual/${cursoSeccionId}/tareas/${t.id}`)
                }
                onVerActividad={(t) =>
                  setRecursoActividad({ tipo: "tarea", id: t.id, titulo: t.titulo })
                }
                onPublicar={(id) => publicar.mutate(id)}
                onSolicitarCerrar={(t) =>
                  setTareaACerrar({
                    tarea: t,
                    asignarCero: new Date(t.fechaLimite).getTime() <= Date.now(),
                  })
                }
                onEditar={(t) => setModalTarea({ abierto: true, tarea: t })}
                onSolicitarEliminar={setTareaAEliminar}
                onAbrirEstudiante={handleAbrirEstudiante}
              />
            ))}
          </div>
        )}
      </PageState>

      <TareasModales
        cursoSeccionId={cursoSeccionId}
        periodoId={periodoId}
        unidades={unidades}
        soloLectura={soloLectura}
        estudianteId={estudianteId}
        modalTarea={modalTarea}
        onModalTareaChange={setModalTarea}
        modalEntregas={modalEntregas}
        onModalEntregasChange={setModalEntregas}
        modalResolverAbierto={modalResolverAbierto}
        tareaIdModalResolver={tareaIdModalResolver}
        onCerrarModalResolver={handleCerrarModalResolver}
        tareaACerrar={tareaACerrar}
        onTareaACerrarChange={setTareaACerrar}
        onConfirmarCerrar={(tareaId, asignarCeroSinEntrega) =>
          cerrar.mutate({ tareaId, asignarCeroSinEntrega })
        }
        tareaAEliminar={tareaAEliminar}
        onTareaAEliminarChange={setTareaAEliminar}
        onConfirmarEliminar={(tareaId) => eliminar.mutate(tareaId)}
        recursoActividad={recursoActividad}
        onRecursoActividadChange={setRecursoActividad}
      />
    </div>
  );
}

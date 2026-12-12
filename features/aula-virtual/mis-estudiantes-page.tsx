"use client";

import * as React from "react";
import { UserGroupIcon } from "@hugeicons/core-free-icons";
import { DataTable } from "@/components/common/data-table";
import { normalizarTexto } from "@/lib/utils";
import { PageHeader } from "@/components/common/page-header";
import {
  FichaEstudianteDocenteModal,
  tieneAlertaEstudiante,
} from "./components/modals/ficha-estudiante-docente-modal";
import {
  crearColumnasEstudiantes,
  MisEstudiantesFiltros,
  MisEstudiantesKpis,
  TODAS_LAS_SECCIONES,
  type FilaEstudianteDocente,
} from "./components/tabs/estudiantes";
import { useMisEstudiantes } from "./hooks";

export function MisEstudiantesPage() {
  const [seccionSeleccionada, setSeccionSeleccionada] = React.useState<string>(TODAS_LAS_SECCIONES);
  const [soloConAlerta, setSoloConAlerta] = React.useState(false);
  const [busqueda, setBusqueda] = React.useState("");
  const [fichaActiva, setFichaActiva] = React.useState<FilaEstudianteDocente | null>(null);

  const { data, isLoading, isError, refetch } = useMisEstudiantes();

  const seccionActiva = React.useMemo(
    () => data?.secciones.find((s) => s.seccionId === seccionSeleccionada),
    [data?.secciones, seccionSeleccionada],
  );

  const todasLasFilas = React.useMemo<FilaEstudianteDocente[]>(() => {
    if (!data) return [];
    return data.secciones.flatMap((s) =>
      s.estudiantes.map((e) => ({
        ...e,
        seccionId: s.seccionId,
        seccionNombre: s.seccionNombre,
        cursos: s.cursos,
      })),
    );
  }, [data]);

  const metricas = React.useMemo(
    () => ({
      total: data?.totalUnicos ?? 0,
      secciones: data?.totalSecciones ?? 0,
      conAlerta: todasLasFilas.filter(tieneAlertaEstudiante).length,
      sinApoderado: todasLasFilas.filter((e) => !e.apoderadoPrincipal).length,
    }),
    [data, todasLasFilas],
  );

  const filtrados = React.useMemo(() => {
    const base = seccionActiva
      ? todasLasFilas.filter((f) => f.seccionId === seccionActiva.seccionId)
      : todasLasFilas;
    const q = normalizarTexto(busqueda.trim());
    return base.filter((est) => {
      if (soloConAlerta && !tieneAlertaEstudiante(est)) return false;
      if (!q) return true;
      return (
        normalizarTexto(est.nombreCompleto).includes(q) ||
        normalizarTexto(est.codigo).includes(q) ||
        normalizarTexto(est.numeroDocumento).includes(q) ||
        normalizarTexto(est.seccionNombre).includes(q) ||
        normalizarTexto(est.apoderadoPrincipal?.nombreCompleto).includes(q)
      );
    });
  }, [todasLasFilas, seccionActiva, soloConAlerta, busqueda]);

  const columns = React.useMemo(
    () =>
      crearColumnasEstudiantes<FilaEstudianteDocente>({
        mostrarSeccion: !seccionActiva,
        mostrarAccesoNotas: true,
        onVerFicha: setFichaActiva,
        obtenerSeccionNombre: (est) => est.seccionNombre,
        obtenerPrimerCurso: (est) => est.cursos[0] ?? null,
      }),
    [seccionActiva],
  );

  return (
    <div className="animate-in fade-in-50 mx-auto flex w-full max-w-6xl min-w-0 flex-col gap-5 duration-300">
      <PageHeader
        title="Mis estudiantes"
        description="Consulta rápida de tus estudiantes por sección, alertas médicas/NEE, contactos familiares y accesos a calificaciones."
        icon={UserGroupIcon}
        breadcrumbs={[{ label: "Inicio", href: "/admin/dashboard" }, { label: "Mis estudiantes" }]}
      />

      <MisEstudiantesKpis
        total={metricas.total}
        secciones={metricas.secciones}
        conAlerta={metricas.conAlerta}
        sinApoderado={metricas.sinApoderado}
        soloConAlerta={soloConAlerta}
        onToggleSoloConAlerta={() => setSoloConAlerta((v) => !v)}
      />

      {data && (
        <MisEstudiantesFiltros
          secciones={data.secciones}
          totalUnicos={data.totalUnicos}
          seccionSeleccionada={seccionSeleccionada}
          onSeccionChange={setSeccionSeleccionada}
          seccionActiva={seccionActiva}
          busqueda={busqueda}
          onBusquedaChange={setBusqueda}
        />
      )}

      <DataTable
        columns={columns}
        data={filtrados}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => void refetch()}
        pagination
        caption="Listado de estudiantes asignados al docente"
        emptyState={{
          title:
            busqueda || soloConAlerta
              ? "No se encontraron estudiantes con ese filtro"
              : "No hay estudiantes asignados",
          description:
            busqueda || soloConAlerta
              ? "Prueba limpiando la búsqueda o cambiando la sección seleccionada."
              : "Aún no tiene secciones con estudiantes matriculados en este año lectivo.",
        }}
      />

      <FichaEstudianteDocenteModal
        estudiante={fichaActiva}
        seccionNombre={fichaActiva?.seccionNombre}
        cursos={fichaActiva?.cursos}
        onOpenChange={(abierto) => {
          if (!abierto) setFichaActiva(null);
        }}
      />
    </div>
  );
}

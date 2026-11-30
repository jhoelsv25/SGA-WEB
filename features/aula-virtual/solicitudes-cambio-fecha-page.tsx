"use client";

import * as React from "react";
import { FileEditIcon } from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/common/page-header";
import { DataTable } from "@/components/common/data-table";
import { ResolverSolicitudModal } from "./components";
import {
  crearColumnasSolicitudes,
  SolicitudesFiltros,
  SolicitudesKpis,
  type FiltroEstadoSolicitud,
} from "./components/solicitudes";
import { useSolicitudes } from "./hooks";
import type { SolicitudCambio } from "./types";

export function SolicitudesCambioFechaPage() {
  const { data: solicitudes = [], isLoading, isError, error, refetch } = useSolicitudes();
  const [enResolucion, setEnResolucion] = React.useState<{
    solicitud: SolicitudCambio;
    accion: "aprobar" | "rechazar";
  } | null>(null);

  const [busqueda, setBusqueda] = React.useState("");
  const [filtroEstado, setFiltroEstado] = React.useState<FiltroEstadoSolicitud>("todas");

  const metricas = React.useMemo(() => {
    const pendientes = solicitudes.filter((s) => s.estado === "solicitada").length;
    const aprobadas = solicitudes.filter((s) => s.estado === "aprobada").length;
    const rechazadas = solicitudes.filter((s) => s.estado === "rechazada").length;
    return { total: solicitudes.length, pendientes, aprobadas, rechazadas };
  }, [solicitudes]);

  const solicitudesFiltradas = React.useMemo(() => {
    const q = busqueda.toLowerCase();
    return solicitudes.filter((s) => {
      const matchEstado = filtroEstado === "todas" ? true : s.estado === filtroEstado;
      const matchBusqueda =
        !q ||
        s.materialTitulo.toLowerCase().includes(q) ||
        s.docenteNombre.toLowerCase().includes(q) ||
        s.cursoNombre.toLowerCase().includes(q) ||
        s.motivo.toLowerCase().includes(q);

      return matchEstado && matchBusqueda;
    });
  }, [solicitudes, filtroEstado, busqueda]);

  const columns = React.useMemo(
    () =>
      crearColumnasSolicitudes((solicitud, accion) => {
        setEnResolucion({ solicitud, accion });
      }),
    [],
  );

  return (
    <div className="animate-in fade-in-50 flex flex-col gap-6 duration-300">
      <PageHeader
        title="Solicitudes de cambio de fecha"
        description="Pedidos de los docentes para mover la fecha de un material congelado."
        icon={FileEditIcon}
        breadcrumbs={[
          { label: "Inicio", href: "/admin/dashboard" },
          { label: "Solicitudes de cambio de fecha" },
        ]}
      />

      <SolicitudesKpis metricas={metricas} />

      <SolicitudesFiltros
        busqueda={busqueda}
        filtroEstado={filtroEstado}
        metricas={metricas}
        onBusquedaChange={setBusqueda}
        onFiltroEstadoChange={setFiltroEstado}
      />

      <DataTable
        columns={columns}
        data={solicitudesFiltradas}
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => void refetch()}
        pagination={false}
        caption="Solicitudes de cambio de fecha de materiales didácticos"
        emptyState={{
          title:
            busqueda || filtroEstado !== "todas"
              ? "No se encontraron solicitudes"
              : "No hay solicitudes",
          description:
            busqueda || filtroEstado !== "todas"
              ? "Prueba cambiando el término de búsqueda o el filtro seleccionado."
              : "Las solicitudes de los docentes aparecerán aquí.",
        }}
      />

      <ResolverSolicitudModal
        solicitud={enResolucion?.solicitud ?? null}
        accion={enResolucion?.accion ?? null}
        onOpenChange={(abierto) => !abierto && setEnResolucion(null)}
      />
    </div>
  );
}

"use client";

import {
  BookOpen01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  FileEditIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { BannerCalendarioEscolar } from "@/features/calendario/components/banner-calendario-escolar";
import { KpiCard } from "./kpi-card";
import { DocenteChartsRow } from "./docente/docente-charts-row";
import { DocenteClasesHoyCard } from "./docente/docente-clases-hoy-card";
import { DocenteTareasCorregirCard } from "./docente/docente-tareas-corregir-card";
import type { DocenteDashboardData } from "../types/dashboard.types";

interface DocenteDashboardViewProps {
  data: DocenteDashboardData;
}

export function DocenteDashboardView({ data }: DocenteDashboardViewProps) {
  const { kpis, graficoEntregas, sesionesHoy, tareasPorCorregir } = data;

  return (
    <div className="space-y-6">
      <BannerCalendarioEscolar esDocente />

      {/* Tarjetas de KPIs principales */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        <KpiCard
          title="Mis Cursos"
          value={kpis.misCursos}
          subtitle={`${kpis.misSecciones} ${kpis.misSecciones === 1 ? "sección asignada" : "secciones asignadas"}`}
          icon={BookOpen01Icon}
          variant="primary"
        />

        <KpiCard
          title="Mis Alumnos"
          value={kpis.misEstudiantes}
          subtitle="En todas tus secciones"
          icon={UserGroupIcon}
          variant="purple"
        />

        <KpiCard
          title="Sesiones de Hoy"
          value={`${kpis.sesionesHoyCompletadas}/${kpis.sesionesHoyTotal}`}
          subtitle={kpis.sesionesHoyTotal === 0 ? "Sin clases hoy" : "Clases del día"}
          icon={Clock01Icon}
          variant={
            kpis.sesionesHoyCompletadas === kpis.sesionesHoyTotal && kpis.sesionesHoyTotal > 0
              ? "success"
              : "info"
          }
        />

        <KpiCard
          title="Por Calificar"
          value={kpis.entregasPendientesCalificar}
          subtitle="Entregas de tareas pendientes"
          icon={FileEditIcon}
          variant={kpis.entregasPendientesCalificar > 0 ? "warning" : "success"}
          trend={{
            value: kpis.entregasPendientesCalificar > 0 ? "Atención" : "Al día",
            positive: kpis.entregasPendientesCalificar === 0,
          }}
        />

        <KpiCard
          title="Asistencia Media"
          value={`${kpis.porcentajeAsistenciaPromedio}%`}
          subtitle="Promedio en tus secciones"
          icon={CheckmarkCircle02Icon}
          variant="success"
        />
      </div>

      {/* Gráficos interactivos: Donut de entregas + Barras de gestión */}
      <DocenteChartsRow kpis={kpis} graficoEntregas={graficoEntregas} />

      {/* Clases del día con tarjetas a color y estado en vivo */}
      <DocenteClasesHoyCard sesionesHoy={sesionesHoy} />

      {/* Tareas por calificar */}
      <DocenteTareasCorregirCard tareasPorCorregir={tareasPorCorregir} />
    </div>
  );
}

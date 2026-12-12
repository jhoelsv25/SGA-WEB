"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartHistogramIcon, FileEditIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardChartEmpty } from "../dashboard-chart-empty";
import type { DocenteDashboardData } from "../../types/dashboard.types";

interface DocenteChartsRowProps {
  kpis: DocenteDashboardData["kpis"];
  graficoEntregas: DocenteDashboardData["graficoEntregas"];
}

export function DocenteChartsRow({ kpis, graficoEntregas }: DocenteChartsRowProps) {
  const calificadas = graficoEntregas.find((g) => g.estado === "Calificadas")?.cantidad ?? 0;
  const pendientes = graficoEntregas.find((g) => g.estado === "Pendientes")?.cantidad ?? 0;
  const totalEntregas = calificadas + pendientes;
  const pctCalificadas = totalEntregas > 0 ? Math.round((calificadas / totalEntregas) * 100) : 100;

  const pctSesionesHoy =
    kpis.sesionesHoyTotal > 0
      ? Math.round((kpis.sesionesHoyCompletadas / kpis.sesionesHoyTotal) * 100)
      : 0;

  const pieData = React.useMemo(() => {
    const items = [
      { name: "Calificadas", value: calificadas, color: "#10b981" },
      { name: "Pendientes", value: pendientes, color: "#f59e0b" },
    ].filter((i) => i.value > 0);
    return items.length > 0 ? items : [{ name: "Sin entregas", value: 1, color: "#e2e8f0" }];
  }, [calificadas, pendientes]);

  const indicadoresData = React.useMemo(
    () => [
      {
        nombre: "Asistencia",
        porcentaje: Math.min(100, Math.max(0, Math.round(kpis.porcentajeAsistenciaPromedio))),
        color: "#10b981",
      },
      {
        nombre: "Calificadas",
        porcentaje: totalEntregas > 0 ? pctCalificadas : 0,
        color: "#0ea5e9",
      },
      {
        nombre: "Clases hoy",
        porcentaje: pctSesionesHoy,
        color: "#8b5cf6",
      },
    ],
    [kpis.porcentajeAsistenciaPromedio, totalEntregas, pctCalificadas, pctSesionesHoy],
  );

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      {/* Gráfico 1: Donut de Estado de Entregas */}
      <Card className="border-border/70 overflow-hidden rounded-2xl shadow-xs">
        <CardHeader className="border-border/50 border-b bg-gradient-to-r from-emerald-500/8 via-transparent to-amber-500/8 pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <HugeiconsIcon icon={FileEditIcon} className="size-4" />
              </span>
              <div>
                <CardTitle className="text-sm font-bold">Estado de Entregas de Tareas</CardTitle>
                <CardDescription className="text-xs">
                  Avance de calificación en el aula virtual
                </CardDescription>
              </div>
            </div>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-700 tabular-nums dark:text-emerald-300">
              {totalEntregas > 0 ? `${pctCalificadas}% al día` : "Sin entregas"}
            </span>
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          {totalEntregas === 0 ? (
            <DashboardChartEmpty
              icon={FileEditIcon}
              title="Sin entregas de tareas aún"
              description="Cuando tus estudiantes envíen actividades verás aquí tu avance de calificación."
              className="h-44"
            />
          ) : (
            <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
              <div className="relative mx-auto h-44 w-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={74}
                      paddingAngle={4}
                      strokeWidth={0}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: unknown, name: unknown) => [
                        `${String(val ?? 0)} entregas`,
                        String(name ?? ""),
                      ]}
                      contentStyle={{
                        borderRadius: "0.75rem",
                        border: "1px solid var(--border)",
                        backgroundColor: "var(--card)",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-foreground text-2xl font-black tabular-nums">
                    {pctCalificadas}%
                  </span>
                  <span className="text-muted-foreground text-[10px] font-semibold uppercase">
                    Calificadas
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/8 px-3 py-2.5">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <span className="size-2.5 rounded-full bg-emerald-500" />
                    <span>Calificadas</span>
                  </span>
                  <span className="font-mono text-sm font-black text-emerald-700 tabular-nums dark:text-emerald-300">
                    {calificadas}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-amber-500/25 bg-amber-500/8 px-3 py-2.5">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
                    <span className="size-2.5 rounded-full bg-amber-500" />
                    <span>Por calificar</span>
                  </span>
                  <span className="font-mono text-sm font-black text-amber-700 tabular-nums dark:text-amber-300">
                    {pendientes}
                  </span>
                </div>

                <p className="text-muted-foreground px-1 text-[11px]">
                  Total registrado: <strong className="text-foreground">{totalEntregas}</strong>{" "}
                  entregas en el período.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Gráfico 2: Indicadores de Desempeño Docente */}
      <Card className="border-border/70 overflow-hidden rounded-2xl shadow-xs">
        <CardHeader className="border-border/50 border-b bg-gradient-to-r from-sky-500/8 via-transparent to-violet-500/8 pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400">
                <HugeiconsIcon icon={ChartHistogramIcon} className="size-4" />
              </span>
              <div>
                <CardTitle className="text-sm font-bold">Indicadores de Gestión</CardTitle>
                <CardDescription className="text-xs">
                  Asistencia en tus aulas, calificación y avance de jornada
                </CardDescription>
              </div>
            </div>
            <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs font-bold text-sky-700 tabular-nums dark:text-sky-300">
              {kpis.misSecciones} {kpis.misSecciones === 1 ? "sección" : "secciones"}
            </span>
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={indicadoresData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="nombre"
                  width={78}
                  tick={{ fontSize: 11, fontWeight: 600 }}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: unknown) => [`${String(value ?? 0)}%`, "Nivel"]}
                  contentStyle={{
                    borderRadius: "0.75rem",
                    border: "1px solid var(--border)",
                    backgroundColor: "var(--card)",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="porcentaje" radius={[0, 8, 8, 0]} barSize={22}>
                  {indicadoresData.map((entry) => (
                    <Cell key={entry.nombre} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

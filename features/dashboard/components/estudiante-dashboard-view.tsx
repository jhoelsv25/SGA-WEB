"use client";

import * as React from "react";
import Link from "next/link";
import { Cell, Pie, PieChart } from "recharts";
import {
  AlertCircleIcon,
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  FileEditIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { BannerCalendarioEscolar } from "@/features/calendario/components/banner-calendario-escolar";
import type { EstudianteDashboardData } from "../types/dashboard.types";
import { DashboardChartEmpty } from "./dashboard-chart-empty";
import { ActividadesTareasCard } from "./estudiante/actividades-tareas-card";
import { HorarioHoyCard } from "./estudiante/horario-hoy-card";
import { KpiCard } from "./kpi-card";

interface EstudianteDashboardViewProps {
  data: EstudianteDashboardData;
  /** El apoderado ve los datos de su hijo(a): los textos no le hablan como si fuera el estudiante. */
  esApoderado?: boolean;
}

const chartConfigTareas = {
  cantidad: { label: "Tareas" },
  entregadas: { label: "Entregadas", color: "#10b981" },
  pendientes: { label: "Pendientes", color: "#f59e0b" },
} satisfies ChartConfig;

export function EstudianteDashboardView({
  data,
  esApoderado = false,
}: EstudianteDashboardViewProps) {
  const { kpis, graficoTareas, proximasTareas, horarioHoy } = data;

  const totalTareas = kpis.tareasPendientes + kpis.tareasEntregadas;
  const porcentajeCumplimiento =
    totalTareas > 0 ? Math.round((kpis.tareasEntregadas / totalTareas) * 100) : 0;
  const totalAsistencia = kpis.presentes + kpis.tardanzas + kpis.faltas + kpis.justificadas;
  const sinAsistencia = totalAsistencia === 0;

  return (
    <div className="space-y-6">
      <BannerCalendarioEscolar />

      {/* Tarjetas de KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title={esApoderado ? "Asistencia" : "Mi Asistencia"}
          value={sinAsistencia ? "—" : `${kpis.porcentajeAsistencia}%`}
          subtitle={`${kpis.presentes} asistencias · ${kpis.tardanzas} tardanzas · ${kpis.faltas} faltas`}
          icon={CheckmarkCircle02Icon}
          variant={sinAsistencia || kpis.porcentajeAsistencia >= 90 ? "success" : "warning"}
          trend={
            sinAsistencia
              ? { value: "Sin registros", neutral: true }
              : {
                  value: kpis.porcentajeAsistencia >= 90 ? "Excelente" : "Regular",
                  positive: kpis.porcentajeAsistencia >= 90,
                }
          }
        />

        <KpiCard
          title="Tareas Pendientes"
          value={kpis.tareasPendientes}
          subtitle={
            kpis.tareasPendientes === 0
              ? esApoderado
                ? "Está al día"
                : "¡Estás al día!"
              : "Tareas por entregar"
          }
          icon={AlertCircleIcon}
          variant={kpis.tareasPendientes > 0 ? "warning" : "success"}
          trend={{
            value: kpis.tareasPendientes > 0 ? "Por entregar" : "Sin pendientes",
            positive: kpis.tareasPendientes === 0,
          }}
        />

        <KpiCard
          title="Tareas Entregadas"
          value={kpis.tareasEntregadas}
          subtitle="Envíos registrados este año"
          icon={FileEditIcon}
          variant="primary"
        />

        <KpiCard
          title="Clases de Hoy"
          value={horarioHoy.length}
          subtitle={horarioHoy.length > 0 ? "Sesiones programadas" : "Sin clases hoy"}
          icon={Clock01Icon}
          variant="info"
        />
      </div>

      {/* Layout balanceado sin huecos vacíos */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <ActividadesTareasCard proximasTareas={proximasTareas} esApoderado={esApoderado} />
          <HorarioHoyCard horarioHoy={horarioHoy} esApoderado={esApoderado} />
        </div>

        <div className="space-y-6 lg:col-span-5">
          {/* Gráfico de Cumplimiento con porcentaje central */}
          <Card className="border-border/70 overflow-hidden rounded-2xl shadow-xs">
            <CardHeader className="border-border/50 bg-muted/20 border-b pb-3">
              <CardTitle className="text-base font-bold">Cumplimiento de Tareas</CardTitle>
              <CardDescription className="text-xs">
                Proporción de actividades enviadas vs pendientes
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5">
              {totalTareas === 0 ? (
                <DashboardChartEmpty
                  icon={CheckmarkCircle02Icon}
                  title="Sin tareas registradas"
                  description={
                    esApoderado
                      ? "No tiene tareas pendientes ni evaluaciones programadas."
                      : "No tienes tareas pendientes ni evaluaciones programadas."
                  }
                  className="h-44"
                />
              ) : (
                <div className="space-y-4">
                  <div className="relative mx-auto flex h-44 w-full max-w-56 items-center justify-center">
                    <ChartContainer config={chartConfigTareas} className="h-44 w-full">
                      <PieChart>
                        <ChartTooltip
                          content={
                            <ChartTooltipContent
                              formatter={(val, _name, item) => (
                                <div>
                                  <p className="font-semibold">{item.payload.estado}</p>
                                  <p className="text-muted-foreground text-xs">{val} tareas</p>
                                </div>
                              )}
                            />
                          }
                        />
                        <Pie
                          data={graficoTareas}
                          dataKey="cantidad"
                          nameKey="estado"
                          innerRadius={52}
                          outerRadius={74}
                          paddingAngle={3}
                          strokeWidth={0}
                        >
                          {graficoTareas.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={entry.estado === "Entregadas" ? "#10b981" : "#f59e0b"}
                            />
                          ))}
                        </Pie>
                      </PieChart>
                    </ChartContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-foreground text-2xl font-black tabular-nums">
                        {porcentajeCumplimiento}%
                      </span>
                      <span className="text-muted-foreground text-[11px] font-medium">
                        {kpis.tareasEntregadas} de {totalTareas}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-emerald-500/10 px-3 py-2.5">
                      <p className="text-[10px] font-semibold text-emerald-700 uppercase dark:text-emerald-400">
                        Entregadas
                      </p>
                      <p className="text-lg font-black text-emerald-700 tabular-nums dark:text-emerald-400">
                        {kpis.tareasEntregadas}
                      </p>
                    </div>
                    <div className="rounded-xl bg-amber-500/10 px-3 py-2.5">
                      <p className="text-[10px] font-semibold text-amber-700 uppercase dark:text-amber-400">
                        Pendientes
                      </p>
                      <p className="text-lg font-black text-amber-700 tabular-nums dark:text-amber-400">
                        {kpis.tareasPendientes}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Resumen visual de Asistencia */}
          <Card className="border-border/70 overflow-hidden rounded-2xl shadow-xs">
            <CardHeader className="border-border/50 bg-muted/20 border-b pb-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base font-bold">Resumen de Asistencia</CardTitle>
                  <CardDescription className="text-xs">
                    Detalle acumulado del periodo escolar
                  </CardDescription>
                </div>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1 rounded-xl text-xs"
                >
                  <Link href="/admin/mi-asistencia">
                    <span>Detalle</span>
                    <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2.5 p-4 text-xs">
              <div className="rounded-xl bg-emerald-500/10 px-3 py-2.5">
                <p className="text-[10px] font-semibold text-emerald-700 uppercase dark:text-emerald-400">
                  Presentes
                </p>
                <p className="text-lg font-black text-emerald-700 tabular-nums dark:text-emerald-400">
                  {kpis.presentes}
                </p>
              </div>
              <div className="rounded-xl bg-amber-500/10 px-3 py-2.5">
                <p className="text-[10px] font-semibold text-amber-700 uppercase dark:text-amber-400">
                  Tardanzas
                </p>
                <p className="text-lg font-black text-amber-700 tabular-nums dark:text-amber-400">
                  {kpis.tardanzas}
                </p>
              </div>
              <div className="rounded-xl bg-rose-500/10 px-3 py-2.5">
                <p className="text-[10px] font-semibold text-rose-700 uppercase dark:text-rose-400">
                  Faltas
                </p>
                <p className="text-lg font-black text-rose-700 tabular-nums dark:text-rose-400">
                  {kpis.faltas}
                </p>
              </div>
              <div className="rounded-xl bg-sky-500/10 px-3 py-2.5">
                <p className="text-[10px] font-semibold text-sky-700 uppercase dark:text-sky-400">
                  Justificadas
                </p>
                <p className="text-lg font-black text-sky-700 tabular-nums dark:text-sky-400">
                  {kpis.justificadas}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

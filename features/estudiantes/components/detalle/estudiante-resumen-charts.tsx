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
import type { EstudianteDetalleResponse } from "../../types/estudiante-detalle.types";

const COLORES_ASISTENCIA = {
  presentes: "#10b981",
  tardanzas: "#f59e0b",
  faltas: "#f43f5e",
  justificadas: "#8b5cf6",
} as const;

export function EstudianteResumenCharts({ data }: { data: EstudianteDetalleResponse }) {
  const { resumenAsistencia, resumenTareas, resumenConducta } = data;

  const pieData = React.useMemo(() => {
    const raw = [
      {
        name: "Presentes",
        value: resumenAsistencia.presentes,
        color: COLORES_ASISTENCIA.presentes,
      },
      {
        name: "Tardanzas",
        value: resumenAsistencia.tardanzas,
        color: COLORES_ASISTENCIA.tardanzas,
      },
      { name: "Faltas", value: resumenAsistencia.faltas, color: COLORES_ASISTENCIA.faltas },
      {
        name: "Justificadas",
        value: resumenAsistencia.justificadas,
        color: COLORES_ASISTENCIA.justificadas,
      },
    ];
    const activos = raw.filter((item) => item.value > 0);
    return activos.length > 0 ? activos : [{ name: "Sin registros", value: 1, color: "#e2e8f0" }];
  }, [resumenAsistencia]);

  const barData = React.useMemo(
    () => [
      { nombre: "Entregadas", valor: resumenTareas.entregadas, color: "#10b981" },
      { nombre: "Pendientes", valor: resumenTareas.pendientes, color: "#f59e0b" },
      { nombre: "Méritos", valor: resumenConducta.meritos, color: "#0ea5e9" },
      { nombre: "Incidencias", valor: resumenConducta.faltas, color: "#f43f5e" },
    ],
    [resumenTareas, resumenConducta],
  );

  const cumplimientoTareasPct =
    resumenTareas.total > 0
      ? Math.round((resumenTareas.entregadas / resumenTareas.total) * 100)
      : 0;

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {/* Gráfico 1: Donut de asistencia escolar */}
      <div className="border-border/70 bg-card rounded-2xl border p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-foreground text-sm font-bold">Asistencia escolar</h3>
            <p className="text-muted-foreground text-xs">
              Distribución de {resumenAsistencia.total} clases registradas
            </p>
          </div>
          <span className="bg-primary/10 text-primary rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums">
            {resumenAsistencia.total > 0
              ? `${resumenAsistencia.porcentajeAsistencia}% efectiva`
              : "Sin datos"}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-1 items-center gap-3 sm:grid-cols-2">
          <div className="relative mx-auto h-40 w-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={68}
                  paddingAngle={resumenAsistencia.total > 0 ? 3 : 0}
                  strokeWidth={0}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: unknown, name: unknown) => [
                    `${String(value ?? 0)} registros`,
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
              <span className="text-foreground text-xl font-black tabular-nums">
                {resumenAsistencia.total}
              </span>
              <span className="text-muted-foreground text-[10px] font-semibold uppercase">
                Clases
              </span>
            </div>
          </div>

          <ul className="space-y-1.5 text-xs">
            {[
              {
                label: "Presentes",
                value: resumenAsistencia.presentes,
                color: COLORES_ASISTENCIA.presentes,
              },
              {
                label: "Tardanzas",
                value: resumenAsistencia.tardanzas,
                color: COLORES_ASISTENCIA.tardanzas,
              },
              {
                label: "Faltas",
                value: resumenAsistencia.faltas,
                color: COLORES_ASISTENCIA.faltas,
              },
              {
                label: "Justificadas",
                value: resumenAsistencia.justificadas,
                color: COLORES_ASISTENCIA.justificadas,
              },
            ].map((item) => (
              <li key={item.label} className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground inline-flex items-center gap-2">
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span>{item.label}</span>
                </span>
                <span className="text-foreground font-bold tabular-nums">{item.value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Gráfico 2: Barras de actividades y conducta */}
      <div className="border-border/70 bg-card rounded-2xl border p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-foreground text-sm font-bold">Desempeño y conducta</h3>
            <p className="text-muted-foreground text-xs">
              {resumenTareas.entregadas} de {resumenTareas.total} tareas entregadas
              {resumenTareas.promedioNota !== null
                ? ` · Promedio ${resumenTareas.promedioNota}`
                : ""}
            </p>
          </div>
          <span className="rounded-full bg-sky-500/10 px-2.5 py-0.5 text-xs font-bold text-sky-700 tabular-nums dark:text-sky-300">
            {resumenTareas.total > 0 ? `${cumplimientoTareasPct}% tareas` : "Sin tareas"}
          </span>
        </div>

        <div className="mt-3 h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={barData}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="nombre" width={78} tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(value: unknown) => [`${String(value ?? 0)}`, "Cantidad"]}
                contentStyle={{
                  borderRadius: "0.75rem",
                  border: "1px solid var(--border)",
                  backgroundColor: "var(--card)",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="valor" radius={[0, 8, 8, 0]} barSize={18}>
                {barData.map((entry) => (
                  <Cell key={entry.nombre} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

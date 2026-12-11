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
import type { DocenteDetalle } from "../../types/docentes.types";

const COLORES_ESTADO = {
  cumplidas: "#10b981",
  parciales: "#f59e0b",
  noCumplidas: "#f43f5e",
  justificadas: "#8b5cf6",
  pendientes: "#94a3b8",
} as const;

export function DocenteResumenCharts({ data }: { data: DocenteDetalle }) {
  const { docente, resumenSesiones, conteos, cargaActual } = data;
  const horasPlan = conteos?.horasPlan ?? cargaActual.reduce((acc, c) => acc + c.horasSemanales, 0);
  const jornada = docente.jornadaHoras || 30;
  const coberturaPct = Math.min(100, Math.round((horasPlan / jornada) * 100));

  const evaluadas =
    resumenSesiones.cumplidas +
    resumenSesiones.parciales +
    resumenSesiones.noCumplidas +
    resumenSesiones.justificadas;
  const cumplimientoPct =
    evaluadas > 0
      ? Math.round(((resumenSesiones.cumplidas + resumenSesiones.justificadas) / evaluadas) * 100)
      : 0;

  const pieData = React.useMemo(() => {
    const raw = [
      { name: "Cumplidas", value: resumenSesiones.cumplidas, color: COLORES_ESTADO.cumplidas },
      { name: "Parciales", value: resumenSesiones.parciales, color: COLORES_ESTADO.parciales },
      {
        name: "No cumplidas",
        value: resumenSesiones.noCumplidas,
        color: COLORES_ESTADO.noCumplidas,
      },
      {
        name: "Justificadas",
        value: resumenSesiones.justificadas,
        color: COLORES_ESTADO.justificadas,
      },
      { name: "Pendientes", value: resumenSesiones.pendientes, color: COLORES_ESTADO.pendientes },
    ];
    const activos = raw.filter((item) => item.value > 0);
    return activos.length > 0 ? activos : [{ name: "Sin registros", value: 1, color: "#e2e8f0" }];
  }, [resumenSesiones]);

  const barData = React.useMemo(
    () => [
      {
        nombre: "En horario",
        horas: horasPlan,
        color: "#881337",
      },
      {
        nombre: "Jornada",
        horas: jornada,
        color: "#0ea5e9",
      },
      {
        nombre: "Disponibles",
        horas: Math.max(0, jornada - horasPlan),
        color: "#10b981",
      },
    ],
    [horasPlan, jornada],
  );

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {/* Gráfico 1: Donut de cumplimiento de sesiones */}
      <div className="border-border/70 bg-card rounded-2xl border p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-foreground text-sm font-bold">Cumplimiento de sesiones</h3>
            <p className="text-muted-foreground text-xs">
              Distribución de {resumenSesiones.total} sesiones en el año lectivo
            </p>
          </div>
          <span className="bg-primary/10 text-primary rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums">
            {cumplimientoPct}% efectivo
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
                  paddingAngle={resumenSesiones.total > 0 ? 3 : 0}
                  strokeWidth={0}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: unknown, name: unknown) => [
                    `${String(value ?? 0)} sesiones`,
                    String(name ?? ""),
                  ]}
                  contentStyle={{
                    borderRadius: "12px",
                    fontSize: "12px",
                    border: "1px solid var(--border)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-foreground text-xl font-black tabular-nums">
                {resumenSesiones.total}
              </span>
              <span className="text-muted-foreground text-[10px] font-semibold uppercase">
                sesiones
              </span>
            </div>
          </div>

          <ul className="space-y-1.5 text-xs">
            {[
              {
                label: "Cumplidas",
                val: resumenSesiones.cumplidas,
                color: COLORES_ESTADO.cumplidas,
              },
              {
                label: "Parciales",
                val: resumenSesiones.parciales,
                color: COLORES_ESTADO.parciales,
              },
              {
                label: "No cumplidas",
                val: resumenSesiones.noCumplidas,
                color: COLORES_ESTADO.noCumplidas,
              },
              {
                label: "Justificadas",
                val: resumenSesiones.justificadas,
                color: COLORES_ESTADO.justificadas,
              },
              {
                label: "Pendientes",
                val: resumenSesiones.pendientes,
                color: COLORES_ESTADO.pendientes,
              },
            ].map((item) => (
              <li key={item.label} className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground flex items-center gap-2">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.label}</span>
                </span>
                <span className="text-foreground font-mono font-bold tabular-nums">{item.val}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Gráfico 2: Barras de carga horaria vs jornada contratada */}
      <div className="border-border/70 bg-card rounded-2xl border p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-foreground text-sm font-bold">Carga horaria vs. Jornada</h3>
            <p className="text-muted-foreground text-xs">
              {horasPlan} h planificadas de {jornada} h contratadas por semana
            </p>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${
              coberturaPct >= 100
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                : "bg-amber-500/15 text-amber-700 dark:text-amber-400"
            }`}
          >
            {coberturaPct}% cubierta
          </span>
        </div>

        <div className="mt-3 h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={barData}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 8, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} opacity={0.25} />
              <XAxis type="number" tick={{ fontSize: 11 }} unit="h" />
              <YAxis
                type="category"
                dataKey="nombre"
                width={82}
                tick={{ fontSize: 11, fontWeight: 600 }}
              />
              <Tooltip
                formatter={(value: unknown) => [`${String(value ?? 0)} horas/sem`, "Horas"]}
                contentStyle={{
                  borderRadius: "12px",
                  fontSize: "12px",
                  border: "1px solid var(--border)",
                }}
              />
              <Bar dataKey="horas" radius={[0, 8, 8, 0]} barSize={22}>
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

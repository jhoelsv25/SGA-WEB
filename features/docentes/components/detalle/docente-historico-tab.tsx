"use client";

import * as React from "react";
import { Calendar03Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { StatusBadge } from "@/components/common/status-badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { DocenteDetalle } from "../../types/docentes.types";

type FiltroEstado = "todas" | "cumplida" | "parcial" | "no_cumplida" | "justificada" | "pendiente";

const ESTADO_SESION_TONE: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  cumplida: "success",
  parcial: "warning",
  no_cumplida: "danger",
  justificada: "info",
  en_curso: "info",
  pendiente: "neutral",
};

const ESTADO_SESION_LABEL: Record<string, string> = {
  cumplida: "Cumplida",
  parcial: "Parcial",
  no_cumplida: "No cumplida",
  justificada: "Justificada",
  en_curso: "En curso",
  pendiente: "Pendiente",
};

const FILTROS: { id: FiltroEstado; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "cumplida", label: "Cumplidas" },
  { id: "parcial", label: "Parciales" },
  { id: "no_cumplida", label: "No cumplidas" },
  { id: "justificada", label: "Justificadas" },
  { id: "pendiente", label: "Pendientes" },
];

export function DocenteHistoricoTab({
  ultimasSesiones,
  ultimasObservaciones,
}: {
  ultimasSesiones: DocenteDetalle["ultimasSesiones"];
  ultimasObservaciones: DocenteDetalle["ultimasObservaciones"];
}) {
  const [busqueda, setBusqueda] = React.useState("");
  const [estadoFiltro, setEstadoFiltro] = React.useState<FiltroEstado>("todas");

  const sesionesFiltradas = React.useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return ultimasSesiones.filter((s) => {
      if (estadoFiltro !== "todas") {
        if (estadoFiltro === "pendiente") {
          if (s.estado !== "pendiente" && s.estado !== "en_curso") return false;
        } else if (s.estado !== estadoFiltro) {
          return false;
        }
      }
      if (
        q &&
        !s.cursoNombre.toLowerCase().includes(q) &&
        !s.seccionNombre.toLowerCase().includes(q) &&
        !(s.tema && s.tema.toLowerCase().includes(q)) &&
        !s.fecha.includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [ultimasSesiones, busqueda, estadoFiltro]);

  return (
    <div className="space-y-5">
      {/* Barra de filtros de sesiones */}
      <div className="border-border/70 bg-card flex flex-col justify-between gap-3 rounded-2xl border p-3.5 shadow-2xs sm:flex-row sm:items-center">
        <div className="relative max-w-sm min-w-56 flex-1">
          <HugeiconsIcon
            icon={Search01Icon}
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2"
          />
          <Input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por fecha, curso, sección o tema..."
            className="h-8.5 rounded-xl pl-8.5 text-xs"
          />
        </div>

        <div className="bg-muted/60 border-border/60 inline-flex flex-wrap items-center gap-1 rounded-xl border p-1">
          {FILTROS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setEstadoFiltro(f.id)}
              className={cn(
                "cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-all",
                estadoFiltro === f.id
                  ? "bg-card text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla de sesiones */}
      <div className="border-border/70 bg-card overflow-hidden rounded-2xl border shadow-2xs">
        <div className="border-border/60 bg-muted/30 flex items-center justify-between border-b px-4 py-3">
          <h3 className="text-sm font-bold">Histórico de sesiones de clase</h3>
          <span className="text-muted-foreground text-xs">
            Mostrando {sesionesFiltradas.length} de {ultimasSesiones.length}
          </span>
        </div>
        {sesionesFiltradas.length === 0 ? (
          <p className="text-muted-foreground p-6 text-center text-xs">
            No hay sesiones que coincidan con el filtro seleccionado.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/40 text-muted-foreground border-b text-[11px] uppercase">
                <tr>
                  <th className="px-4 py-2.5">Fecha</th>
                  <th className="px-4 py-2.5">Horario</th>
                  <th className="px-4 py-2.5">Curso / Sección</th>
                  <th className="px-4 py-2.5">Tema</th>
                  <th className="px-4 py-2.5">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-border/50 divide-y">
                {sesionesFiltradas.map((s) => (
                  <tr key={s.id} className="hover:bg-muted/20">
                    <td className="px-4 py-2.5 font-mono whitespace-nowrap">{s.fecha}</td>
                    <td className="px-4 py-2.5 font-mono whitespace-nowrap">
                      {s.horaInicio}–{s.horaFin}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="font-semibold">{s.cursoNombre}</span>
                      <span className="text-muted-foreground block text-[11px]">
                        {s.seccionNombre}
                      </span>
                    </td>
                    <td className="text-muted-foreground max-w-xs truncate px-4 py-2.5">
                      {s.tema || "—"}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <StatusBadge tone={ESTADO_SESION_TONE[s.estado] ?? "neutral"} dot size="sm">
                        {ESTADO_SESION_LABEL[s.estado] ?? s.estado}
                        {s.minutosPerdidos > 0 ? ` · ${s.minutosPerdidos} min` : ""}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Observaciones de aula */}
      {ultimasObservaciones.length > 0 && (
        <div className="border-border/70 bg-card overflow-hidden rounded-2xl border shadow-2xs">
          <div className="border-border/60 bg-muted/30 flex items-center justify-between border-b px-4 py-3">
            <h3 className="text-sm font-bold">Últimas observaciones de aula</h3>
            <span className="text-muted-foreground text-xs">
              {ultimasObservaciones.length} registros
            </span>
          </div>
          <ul className="divide-border/50 divide-y">
            {ultimasObservaciones.map((o) => (
              <li
                key={o.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-semibold">
                    {o.cursoNombre} · {o.seccionNombre}
                  </p>
                  <p className="text-muted-foreground inline-flex items-center gap-1 text-[11px]">
                    <HugeiconsIcon icon={Calendar03Icon} className="size-3" />
                    <span>
                      {o.fecha} · {o.horaInicio}–{o.horaFin}
                    </span>
                  </p>
                </div>
                <StatusBadge tone="info" size="sm">
                  {o.estado}
                </StatusBadge>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

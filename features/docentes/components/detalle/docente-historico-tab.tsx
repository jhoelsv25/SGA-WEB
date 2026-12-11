"use client";

import * as React from "react";
import {
  Calendar03Icon,
  Clock01Icon,
  FileEditIcon,
  Link01Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { StatusBadge } from "@/components/common/status-badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { DocenteDetalle } from "../../types/docentes.types";

type SubVista = "notas_horario" | "sesiones" | "observaciones_aula";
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

const TIPO_NOTA_CONFIG: Record<
  "nota" | "observacion" | "cambio",
  { label: string; tone: "info" | "warning" | "neutral" }
> = {
  observacion: { label: "Observación", tone: "warning" },
  nota: { label: "Nota", tone: "info" },
  cambio: { label: "Registro de cambio", tone: "neutral" },
};

const NOMBRES_DIA: Record<number, string> = {
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
  7: "Domingo",
};

const FILTROS: { id: FiltroEstado; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "cumplida", label: "Cumplidas" },
  { id: "parcial", label: "Parciales" },
  { id: "no_cumplida", label: "No cumplidas" },
  { id: "justificada", label: "Justificadas" },
  { id: "pendiente", label: "Pendientes" },
];

function formatearFechaHoraLima(valor: string): string {
  const normalizado = valor.includes("T") ? valor : valor.replace(" ", "T");
  const conZona = /[zZ]|[+-]\d{2}:?\d{2}$/.test(normalizado) ? normalizado : `${normalizado}Z`;
  const fecha = new Date(conZona);
  if (Number.isNaN(fecha.getTime())) return valor;
  return fecha.toLocaleString("es-PE", {
    timeZone: "America/Lima",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function inicialesDe(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "U";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
}

export function DocenteHistoricoTab({
  ultimasSesiones,
  ultimasObservaciones,
  observacionesHorario = [],
}: {
  ultimasSesiones: DocenteDetalle["ultimasSesiones"];
  ultimasObservaciones: DocenteDetalle["ultimasObservaciones"];
  observacionesHorario?: NonNullable<DocenteDetalle["observacionesHorario"]>;
}) {
  const [subVista, setSubVista] = React.useState<SubVista>(
    observacionesHorario.length > 0 ? "notas_horario" : "sesiones",
  );
  const [busqueda, setBusqueda] = React.useState("");
  const [estadoFiltro, setEstadoFiltro] = React.useState<FiltroEstado>("todas");

  const notasFiltradas = React.useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return observacionesHorario;
    return observacionesHorario.filter(
      (n) =>
        n.contenido.toLowerCase().includes(q) ||
        n.autorNombre.toLowerCase().includes(q) ||
        (n.cursoNombre && n.cursoNombre.toLowerCase().includes(q)) ||
        n.seccionNombre.toLowerCase().includes(q),
    );
  }, [observacionesHorario, busqueda]);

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
    <div className="border-border/70 bg-card overflow-hidden rounded-2xl border shadow-xs">
      {/* Cabecera unificada con sub-pestañas y buscador integrado */}
      <div className="border-border/60 bg-muted/25 space-y-3 border-b p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="bg-muted/70 inline-flex flex-wrap items-center gap-1 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setSubVista("notas_horario")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                subVista === "notas_horario"
                  ? "bg-card text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <HugeiconsIcon icon={FileEditIcon} className="size-3.5" />
              <span>Notas del horario ({observacionesHorario.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubVista("sesiones")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                subVista === "sesiones"
                  ? "bg-card text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <HugeiconsIcon icon={Clock01Icon} className="size-3.5" />
              <span>Sesiones ({ultimasSesiones.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubVista("observaciones_aula")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                subVista === "observaciones_aula"
                  ? "bg-card text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <HugeiconsIcon icon={Calendar03Icon} className="size-3.5" />
              <span>Observaciones de aula ({ultimasObservaciones.length})</span>
            </button>
          </div>

          {subVista !== "observaciones_aula" && (
            <div className="relative w-full sm:w-64">
              <HugeiconsIcon
                icon={Search01Icon}
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2"
              />
              <Input
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder={
                  subVista === "notas_horario"
                    ? "Buscar en notas del horario..."
                    : "Buscar fecha, curso o tema..."
                }
                className="bg-background h-8.5 rounded-xl pl-8.5 text-xs"
              />
            </div>
          )}
        </div>

        {subVista === "sesiones" && (
          <div className="flex flex-wrap items-center gap-1">
            {FILTROS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setEstadoFiltro(f.id)}
                className={cn(
                  "cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all",
                  estadoFiltro === f.id
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "bg-background/80 text-muted-foreground hover:text-foreground border-border/60 border",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Contenido según sub-vista */}
      {subVista === "notas_horario" ? (
        notasFiltradas.length === 0 ? (
          <div className="text-muted-foreground flex flex-col items-center justify-center gap-1.5 p-10 text-center text-xs">
            <HugeiconsIcon icon={FileEditIcon} className="size-5 opacity-40" />
            <p>
              {observacionesHorario.length === 0
                ? "Aún no hay notas ni observaciones registradas en los bloques horarios de este docente."
                : "No hay notas que coincidan con la búsqueda."}
            </p>
          </div>
        ) : (
          <ul className="divide-border/50 divide-y">
            {notasFiltradas.map((obs) => {
              const metaTipo = TIPO_NOTA_CONFIG[obs.tipo] ?? TIPO_NOTA_CONFIG.observacion;
              const diaTexto = obs.diaSemana ? NOMBRES_DIA[obs.diaSemana] : null;
              const bloqueTexto = [
                diaTexto,
                obs.horaInicio && obs.horaFin ? `${obs.horaInicio}–${obs.horaFin}` : null,
                obs.cursoNombre,
                obs.seccionNombre,
              ]
                .filter(Boolean)
                .join(" · ");

              return (
                <li key={obs.id} className="hover:bg-muted/15 space-y-2 p-4 transition-colors">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold">
                        {inicialesDe(obs.autorNombre)}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-foreground text-xs font-bold">
                            {obs.autorNombre}
                          </span>
                          {obs.autorRol && (
                            <span className="bg-muted text-muted-foreground rounded-md px-1.5 py-0.5 text-[10px] font-semibold">
                              {obs.autorRol}
                            </span>
                          )}
                        </div>
                        <p className="text-muted-foreground mt-0.5 inline-flex items-center gap-1 text-[11px]">
                          <HugeiconsIcon icon={Clock01Icon} className="size-3" />
                          <span>{formatearFechaHoraLima(obs.creadoEn)}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge tone={metaTipo.tone} size="sm">
                        {metaTipo.label}
                      </StatusBadge>
                      {bloqueTexto && (
                        <span className="border-primary/25 bg-primary/5 text-primary inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold">
                          <HugeiconsIcon icon={Calendar03Icon} className="size-3 shrink-0" />
                          <span>{bloqueTexto}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-foreground/90 pl-10.5 text-sm leading-relaxed whitespace-pre-wrap">
                    {obs.contenido}
                  </p>

                  {obs.documentoUrl && (
                    <div className="pl-10.5">
                      <a
                        href={obs.documentoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="border-primary/25 bg-primary/5 text-primary hover:bg-primary/10 inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors"
                      >
                        <HugeiconsIcon icon={Link01Icon} className="size-3.5 shrink-0" />
                        <span className="truncate">{obs.documentoUrl}</span>
                      </a>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )
      ) : subVista === "sesiones" ? (
        sesionesFiltradas.length === 0 ? (
          <p className="text-muted-foreground p-8 text-center text-xs">
            No hay sesiones que coincidan con el filtro seleccionado.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/35 text-muted-foreground border-b text-[11px] uppercase">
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
        )
      ) : ultimasObservaciones.length === 0 ? (
        <p className="text-muted-foreground p-8 text-center text-xs">
          No hay observaciones de aula registradas para este docente.
        </p>
      ) : (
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
      )}
    </div>
  );
}

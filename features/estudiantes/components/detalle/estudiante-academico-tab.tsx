"use client";

import * as React from "react";
import { BookOpen01Icon, File02Icon, Search01Icon, Task01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/formatters/date";
import { normalizarTexto } from "@/lib/utils";
import type {
  EstudianteDetalleLibretaItem,
  EstudianteDetalleMatriculaItem,
  EstudianteDetalleTareaItem,
} from "../../types/estudiante-detalle.types";

const ESTADO_TAREA_META: Record<
  string,
  { label: string; tone: "success" | "warning" | "danger" | "info" | "neutral" }
> = {
  calificada: { label: "Calificada", tone: "success" },
  entregada: { label: "Entregada", tone: "info" },
  devuelta: { label: "Devuelta", tone: "warning" },
  en_progreso: { label: "En progreso", tone: "neutral" },
  borrador: { label: "Borrador", tone: "neutral" },
  pendiente: { label: "Pendiente", tone: "danger" },
};

const PAGE_SIZE = 8;

export function EstudianteAcademicoTab({
  matriculas,
  libretas,
  tareas,
}: {
  matriculas: EstudianteDetalleMatriculaItem[];
  libretas: EstudianteDetalleLibretaItem[];
  tareas: EstudianteDetalleTareaItem[];
}) {
  const [busquedaTarea, setBusquedaTarea] = React.useState("");
  const [pagina, setPagina] = React.useState(1);

  const tareasFiltradas = React.useMemo(() => {
    const q = normalizarTexto(busquedaTarea.trim());
    if (!q) return tareas;
    return tareas.filter(
      (t) => normalizarTexto(t.titulo).includes(q) || normalizarTexto(t.cursoNombre).includes(q),
    );
  }, [tareas, busquedaTarea]);

  const totalPaginas = Math.max(1, Math.ceil(tareasFiltradas.length / PAGE_SIZE));
  const paginaSegura = Math.min(pagina, totalPaginas);
  const tareasVisibles = React.useMemo(() => {
    const inicio = (paginaSegura - 1) * PAGE_SIZE;
    return tareasFiltradas.slice(inicio, inicio + PAGE_SIZE);
  }, [tareasFiltradas, paginaSegura]);

  return (
    <div className="space-y-4">
      {/* 1. Libretas oficiales publicadas */}
      <section className="border-border/70 bg-card rounded-2xl border p-4 shadow-xs sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HugeiconsIcon icon={File02Icon} className="text-primary size-4" />
            <h3 className="text-foreground text-sm font-bold">Libretas oficiales</h3>
          </div>
          <span className="bg-muted text-muted-foreground rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
            {libretas.length} publicadas
          </span>
        </div>

        {libretas.length === 0 ? (
          <p className="border-border/60 text-muted-foreground rounded-xl border border-dashed py-6 text-center text-xs">
            Aún no hay libretas publicadas para este estudiante.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {libretas.map((lib) => (
              <div
                key={lib.id}
                className="border-border/60 bg-muted/15 flex flex-col justify-between gap-2.5 rounded-xl border p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-foreground text-xs font-bold">{lib.periodoNombre}</p>
                    <p className="text-muted-foreground font-mono text-[11px]">Año {lib.anio}</p>
                  </div>
                  <StatusBadge tone={lib.estado === "a_tiempo" ? "success" : "warning"} size="sm">
                    {lib.estado === "a_tiempo" ? "Publicada" : "Fuera de plazo"}
                  </StatusBadge>
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-muted-foreground">
                    {lib.vistoEn ? "Vista por familia" : "Pendiente de lectura"}
                  </span>
                  {lib.archivoUrl ? (
                    <a
                      href={lib.archivoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary font-semibold hover:underline"
                    >
                      Abrir PDF
                    </a>
                  ) : lib.tieneContenido ? (
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      Boleta digital
                    </span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Tareas del aula virtual */}
      <section className="border-border/70 bg-card space-y-3 rounded-2xl border p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HugeiconsIcon icon={Task01Icon} className="text-primary size-4" />
            <h3 className="text-foreground text-sm font-bold">Actividades del aula virtual</h3>
          </div>
          <div className="relative w-full sm:w-64">
            <HugeiconsIcon
              icon={Search01Icon}
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2"
            />
            <Input
              value={busquedaTarea}
              onChange={(e) => {
                setBusquedaTarea(e.target.value);
                setPagina(1);
              }}
              placeholder="Buscar actividad o curso..."
              className="h-8 rounded-xl pl-8.5 text-xs"
            />
          </div>
        </div>

        {tareasVisibles.length === 0 ? (
          <p className="border-border/60 text-muted-foreground rounded-xl border border-dashed py-6 text-center text-xs">
            No se encontraron actividades registradas para su sección actual.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-border/60 text-muted-foreground border-b text-[11px] uppercase">
                    <th className="py-2 pr-3 font-semibold">Actividad</th>
                    <th className="py-2 pr-3 font-semibold">Curso</th>
                    <th className="py-2 pr-3 font-semibold">Vencimiento</th>
                    <th className="py-2 pr-3 font-semibold">Estado</th>
                    <th className="py-2 text-right font-semibold">Nota</th>
                  </tr>
                </thead>
                <tbody className="divide-border/50 divide-y">
                  {tareasVisibles.map((t) => {
                    const meta = ESTADO_TAREA_META[t.estadoEntrega] ?? ESTADO_TAREA_META.pendiente;
                    return (
                      <tr key={t.id} className="hover:bg-muted/20 transition-colors">
                        <td className="text-foreground max-w-xs truncate py-2.5 pr-3 font-semibold">
                          {t.titulo}
                        </td>
                        <td className="py-2.5 pr-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="size-2 rounded-full"
                              style={{ backgroundColor: t.cursoColor || "#6366f1" }}
                            />
                            <span>{t.cursoNombre}</span>
                          </span>
                        </td>
                        <td className="text-muted-foreground py-2.5 pr-3 font-mono whitespace-nowrap">
                          {formatDate(t.fechaLimite, "dd/MM/yyyy")}
                        </td>
                        <td className="py-2.5 pr-3 whitespace-nowrap">
                          <StatusBadge tone={meta.tone} size="sm" dot>
                            {meta.label}
                          </StatusBadge>
                        </td>
                        <td className="text-foreground py-2.5 text-right font-mono font-bold tabular-nums">
                          {t.nota !== null ? `${t.nota}/${t.puntajeMaximo}` : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {totalPaginas > 1 ? (
              <div className="border-border/60 flex items-center justify-between border-t pt-3 text-xs">
                <span className="text-muted-foreground tabular-nums">
                  Página {paginaSegura} de {totalPaginas} ({tareasFiltradas.length} actividades)
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={paginaSegura <= 1}
                    onClick={() => setPagina((p) => Math.max(1, p - 1))}
                    className="h-7 rounded-lg px-2.5 text-xs"
                  >
                    Anterior
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={paginaSegura >= totalPaginas}
                    onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
                    className="h-7 rounded-lg px-2.5 text-xs"
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </section>

      {/* 3. Historial de matrículas */}
      <section className="border-border/70 bg-card rounded-2xl border p-4 shadow-xs sm:p-5">
        <div className="mb-3 flex items-center gap-2">
          <HugeiconsIcon icon={BookOpen01Icon} className="text-primary size-4" />
          <h3 className="text-foreground text-sm font-bold">Historial de matrículas</h3>
        </div>

        {matriculas.length === 0 ? (
          <p className="border-border/60 text-muted-foreground rounded-xl border border-dashed py-6 text-center text-xs">
            Sin matrículas registradas.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-border/60 text-muted-foreground border-b text-[11px] uppercase">
                  <th className="py-2 pr-3 font-semibold">Año</th>
                  <th className="py-2 pr-3 font-semibold">Código</th>
                  <th className="py-2 pr-3 font-semibold">Grado / Sección</th>
                  <th className="py-2 pr-3 font-semibold">Tipo</th>
                  <th className="py-2 pr-3 font-semibold">Fecha</th>
                  <th className="py-2 font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-border/50 divide-y">
                {matriculas.map((m) => (
                  <tr key={m.id} className="hover:bg-muted/20 transition-colors">
                    <td className="text-foreground py-2.5 pr-3 font-mono font-bold">{m.anio}</td>
                    <td className="text-muted-foreground py-2.5 pr-3 font-mono">{m.codigo}</td>
                    <td className="text-foreground py-2.5 pr-3 font-semibold">
                      {m.gradoNombre} · &ldquo;{m.seccionNombre}&rdquo;
                    </td>
                    <td className="text-muted-foreground py-2.5 pr-3 capitalize">{m.tipo}</td>
                    <td className="text-muted-foreground py-2.5 pr-3 font-mono">
                      {m.fechaMatricula}
                    </td>
                    <td className="py-2.5">
                      <StatusBadge
                        tone={
                          m.estado === "matriculado"
                            ? "success"
                            : m.estado === "culminado"
                              ? "info"
                              : "warning"
                        }
                        size="sm"
                        dot
                      >
                        {m.estado}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

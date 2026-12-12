"use client";

import * as React from "react";
import { Calendar03Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, normalizarTexto } from "@/lib/utils";
import type { EstudianteDetalleAsistenciaItem } from "../../types/estudiante-detalle.types";

const ESTADO_META: Record<
  EstudianteDetalleAsistenciaItem["estado"],
  { label: string; tone: "success" | "warning" | "danger" | "info" }
> = {
  presente: { label: "Presente", tone: "success" },
  tardanza: { label: "Tardanza", tone: "warning" },
  falta: { label: "Falta", tone: "danger" },
  falta_justificada: { label: "Justificada", tone: "info" },
};

const FILTROS = [
  { id: "todos", label: "Todas" },
  { id: "presente", label: "Presentes" },
  { id: "tardanza", label: "Tardanzas" },
  { id: "falta", label: "Faltas" },
  { id: "falta_justificada", label: "Justificadas" },
] as const;

const PAGE_SIZE = 12;

export function EstudianteAsistenciaTab({
  asistencias,
}: {
  asistencias: EstudianteDetalleAsistenciaItem[];
}) {
  const [estadoFiltro, setEstadoFiltro] = React.useState<string>("todos");
  const [busqueda, setBusqueda] = React.useState("");
  const [pagina, setPagina] = React.useState(1);

  const filtradas = React.useMemo(() => {
    const q = normalizarTexto(busqueda.trim());
    return asistencias.filter((item) => {
      if (estadoFiltro !== "todos" && item.estado !== estadoFiltro) return false;
      if (!q) return true;
      return (
        normalizarTexto(item.cursoNombre).includes(q) ||
        normalizarTexto(item.fecha).includes(q) ||
        normalizarTexto(item.justificacion).includes(q)
      );
    });
  }, [asistencias, estadoFiltro, busqueda]);

  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / PAGE_SIZE));
  const paginaSegura = Math.min(pagina, totalPaginas);
  const visibles = React.useMemo(() => {
    const inicio = (paginaSegura - 1) * PAGE_SIZE;
    return filtradas.slice(inicio, inicio + PAGE_SIZE);
  }, [filtradas, paginaSegura]);

  return (
    <div className="border-border/70 bg-card space-y-4 rounded-2xl border p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTROS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setEstadoFiltro(f.id);
                setPagina(1);
              }}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors",
                estadoFiltro === f.id
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <HugeiconsIcon
            icon={Search01Icon}
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2"
          />
          <Input
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setPagina(1);
            }}
            placeholder="Buscar curso o fecha..."
            className="h-8 rounded-xl pl-8.5 text-xs"
          />
        </div>
      </div>

      {visibles.length === 0 ? (
        <div className="border-border/60 text-muted-foreground flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed py-10 text-center text-xs">
          <HugeiconsIcon icon={Calendar03Icon} className="size-6 opacity-40" />
          <p>No hay registros de asistencia que coincidan con el filtro.</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-border/60 text-muted-foreground border-b text-[11px] uppercase">
                  <th className="py-2 pr-3 font-semibold">Fecha</th>
                  <th className="py-2 pr-3 font-semibold">Curso</th>
                  <th className="py-2 pr-3 font-semibold">Estado</th>
                  <th className="py-2 font-semibold">Justificación</th>
                </tr>
              </thead>
              <tbody className="divide-border/50 divide-y">
                {visibles.map((item) => {
                  const meta = ESTADO_META[item.estado] ?? ESTADO_META.presente;
                  return (
                    <tr key={item.id} className="hover:bg-muted/20 transition-colors">
                      <td className="text-foreground py-2.5 pr-3 font-mono font-semibold whitespace-nowrap">
                        {item.fecha}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="inline-flex items-center gap-2 font-medium">
                          <span
                            className="size-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: item.cursoColor || "#6366f1" }}
                          />
                          <span>{item.cursoNombre}</span>
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">
                        <StatusBadge tone={meta.tone} size="sm" dot>
                          {meta.label}
                        </StatusBadge>
                      </td>
                      <td className="text-muted-foreground max-w-xs truncate py-2.5">
                        {item.justificacion || "—"}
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
                Página {paginaSegura} de {totalPaginas} ({filtradas.length} registros)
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
    </div>
  );
}

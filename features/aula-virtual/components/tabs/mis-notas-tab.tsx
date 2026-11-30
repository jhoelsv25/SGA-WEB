"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  Award01Icon,
  BookOpen01Icon,
  Comment01Icon,
} from "@hugeicons/core-free-icons";
import { StatusBadge } from "@/components/common/status-badge";
import { EmptyState } from "@/components/common/empty-state";
import { PageState } from "@/components/common/page-state";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/formatters/date";
import { useMisNotas } from "../../hooks";
import { ETIQUETA_ESTADO_ENTREGA } from "../../consts";
import type { CursoNotasEstudiante, TareaEstudianteNota } from "../../types";

const ETIQUETA_TIPO_TAREA: Record<string, string> = {
  examen: "Examen",
  cuestionario: "Cuestionario",
  trabajo: "Trabajo",
  proyecto: "Proyecto",
};

export function tonoLiteral(
  literal: "AD" | "A" | "B" | "C" | null | undefined,
): "success" | "brand" | "warning" | "danger" | "neutral" {
  if (literal === "AD") return "success";
  if (literal === "A") return "brand";
  if (literal === "B") return "warning";
  if (literal === "C") return "danger";
  return "neutral";
}

function claseNotaNumero(nota: number): string {
  if (nota >= 14) return "text-emerald-600 dark:text-emerald-400";
  if (nota >= 11) return "text-amber-600 dark:text-amber-400";
  return "text-rose-600 dark:text-rose-400";
}

export function CursoNotasCard({
  item,
  mostrarEnlaceAula = false,
}: {
  item: CursoNotasEstudiante;
  mostrarEnlaceAula?: boolean;
}) {
  const tareas = item.tareas ?? [];
  const calificadasCount = tareas.filter((t) => t.nota !== null && t.nota !== undefined).length;
  const promediosActivos = Object.entries(item.promediosPorTipo ?? {}).filter(
    ([, val]) => typeof val === "number",
  );

  return (
    <div className="bg-card space-y-4 rounded-xl border p-5 shadow-2xs">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-3.5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold">{item.cursoNombre}</h3>
            {item.periodoNombre && (
              <StatusBadge tone="neutral">Bimestre {item.periodoNombre}</StatusBadge>
            )}
          </div>
          <p className="text-muted-foreground text-xs">
            {item.seccionNombre}
            {item.docenteNombre ? ` · Docente: ${item.docenteNombre}` : ""}
            {` · ${calificadasCount}/${tareas.length} evaluadas`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {mostrarEnlaceAula && (
            <Button variant="outline" size="sm" asChild className="h-8 gap-1.5 text-xs">
              <Link href={`/admin/aula-virtual/${item.cursoSeccionId}`}>
                <HugeiconsIcon icon={BookOpen01Icon} size={14} />
                Ir al aula
              </Link>
            </Button>
          )}
          <div className="flex items-center gap-2">
            <div className="text-right">
              <span
                className={`font-mono text-lg font-black ${
                  calificadasCount > 0 && typeof item.notaFinal === "number"
                    ? claseNotaNumero(item.notaFinal)
                    : "text-muted-foreground"
                }`}
              >
                {calificadasCount > 0 && typeof item.notaFinal === "number"
                  ? item.notaFinal.toFixed(2)
                  : "—"}
              </span>
              <span className="text-muted-foreground text-xs"> / 20</span>
            </div>
            {calificadasCount > 0 && item.notaLiteral && (
              <StatusBadge tone={tonoLiteral(item.notaLiteral)}>{item.notaLiteral}</StatusBadge>
            )}
          </div>
        </div>
      </div>

      {promediosActivos.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {promediosActivos.map(([tipo, promedio]) => (
            <span
              key={tipo}
              className="bg-muted/60 text-muted-foreground inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px]"
            >
              <span>{ETIQUETA_TIPO_TAREA[tipo] ?? tipo}:</span>
              <strong className="text-foreground font-mono">{Number(promedio).toFixed(1)}</strong>
            </span>
          ))}
        </div>
      )}

      {tareas.length > 0 ? (
        <div className="divide-y rounded-lg border">
          {tareas.map((t: TareaEstudianteNota) => {
            const esDevuelta = t.estadoEntrega === "devuelta";
            const tieneNota = t.nota !== null && t.nota !== undefined;

            return (
              <div
                key={t.tareaId}
                className="hover:bg-muted/25 space-y-2.5 p-3.5 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/aula-virtual/${item.cursoSeccionId}?tab=tareas&tareaId=${t.tareaId}`}
                        className="group text-foreground hover:text-primary inline-flex items-center gap-1 text-sm font-semibold transition-colors"
                      >
                        <span>{t.titulo}</span>
                        <HugeiconsIcon
                          icon={ArrowRight01Icon}
                          size={14}
                          className="text-muted-foreground group-hover:text-primary shrink-0 transition-transform group-hover:translate-x-0.5"
                        />
                      </Link>
                      <StatusBadge tone="neutral">
                        {ETIQUETA_TIPO_TAREA[t.tipo] ?? t.tipo.toUpperCase()}
                      </StatusBadge>
                      {t.esTardia && <StatusBadge tone="warning">Tardía</StatusBadge>}
                    </div>
                    <p className="text-muted-foreground text-xs">
                      Fecha límite: {formatDate(t.fechaLimite)}
                      {t.calificadaEn ? ` · Calificada: ${formatDate(t.calificadaEn)}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <StatusBadge
                      tone={
                        t.estadoEntrega === "calificada"
                          ? "success"
                          : t.estadoEntrega === "entregada"
                            ? "brand"
                            : esDevuelta
                              ? "warning"
                              : "neutral"
                      }
                    >
                      {ETIQUETA_ESTADO_ENTREGA[t.estadoEntrega] ?? t.estadoEntrega}
                    </StatusBadge>
                    <span
                      className={`min-w-18 text-right font-mono text-sm font-bold ${
                        tieneNota ? claseNotaNumero(Number(t.nota)) : "text-muted-foreground"
                      }`}
                    >
                      {tieneNota ? `${Number(t.nota).toFixed(1)} / 20` : "—"}
                    </span>
                  </div>
                </div>

                {t.retroalimentacion && (
                  <div
                    className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                      esDevuelta
                        ? "border-amber-200 bg-amber-50/70 text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100"
                        : "bg-muted/40 border-border/70 text-foreground"
                    }`}
                  >
                    <HugeiconsIcon
                      icon={Comment01Icon}
                      size={14}
                      className={`mt-0.5 shrink-0 ${
                        esDevuelta ? "text-amber-600 dark:text-amber-400" : "text-primary"
                      }`}
                    />
                    <div className="min-w-0 space-y-0.5">
                      <span className="font-semibold">
                        {esDevuelta
                          ? "Observación del docente (devuelta):"
                          : "Retroalimentación del docente:"}
                      </span>{" "}
                      <span className="whitespace-pre-line">{t.retroalimentacion}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-muted-foreground text-xs italic">
          No hay tareas ni evaluaciones publicadas en este curso para el bimestre seleccionado.
        </p>
      )}
    </div>
  );
}

export function MisNotasTab({
  cursoSeccionId,
  periodoId,
  estudianteId,
}: {
  cursoSeccionId?: string;
  periodoId?: string;
  estudianteId?: string;
}) {
  const [verTodos, setVerTodos] = React.useState(false);
  const {
    data: notas = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useMisNotas(periodoId, estudianteId);

  const notasVisibles = React.useMemo(() => {
    if (!cursoSeccionId || verTodos) return notas;
    const soloCurso = notas.filter((c) => c.cursoSeccionId === cursoSeccionId);
    return soloCurso.length > 0 ? soloCurso : notas;
  }, [cursoSeccionId, notas, verTodos]);

  return (
    <PageState
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={() => void refetch()}
      errorTitle="No se pudieron cargar sus calificaciones"
    >
      {notas.length === 0 ? (
        <EmptyState
          title="Sin calificaciones registradas"
          description="Aún no hay actividades evaluadas en este periodo escolar."
          icon={Award01Icon}
        />
      ) : (
        <div className="space-y-4">
          {cursoSeccionId && notas.length > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1 rounded-lg border p-1">
                <button
                  type="button"
                  onClick={() => setVerTodos(false)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    !verTodos
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Este curso
                </button>
                <button
                  type="button"
                  onClick={() => setVerTodos(true)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    verTodos
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Todos mis cursos ({notas.length})
                </button>
              </div>
              <Button variant="outline" size="sm" asChild className="h-8 gap-1.5 text-xs">
                <Link href="/admin/mis-calificaciones">
                  <HugeiconsIcon icon={Award01Icon} size={14} />
                  Ver resumen completo
                </Link>
              </Button>
            </div>
          )}

          <div className="space-y-5">
            {notasVisibles.map((item: CursoNotasEstudiante) => (
              <CursoNotasCard
                key={item.cursoSeccionId}
                item={item}
                mostrarEnlaceAula={verTodos && item.cursoSeccionId !== cursoSeccionId}
              />
            ))}
          </div>
        </div>
      )}
    </PageState>
  );
}

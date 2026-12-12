"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight01Icon, Clock01Icon, Task01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { EstudianteDashboardData } from "../../types/dashboard.types";

type FiltroTarea = "todas" | "pendientes" | "entregadas";

export function ActividadesTareasCard({
  proximasTareas,
  esApoderado,
}: {
  proximasTareas: EstudianteDashboardData["proximasTareas"];
  esApoderado: boolean;
}) {
  const [filtro, setFiltro] = React.useState<FiltroTarea>("todas");
  const [ahoraMs] = React.useState(() => Date.now());

  const conteos = React.useMemo(() => {
    const pendientes = proximasTareas.filter((t) => t.estadoEntrega === "pendiente").length;
    const entregadas = proximasTareas.length - pendientes;
    return { todas: proximasTareas.length, pendientes, entregadas };
  }, [proximasTareas]);

  const tareasFiltradas = React.useMemo(() => {
    if (filtro === "pendientes") {
      return proximasTareas.filter((t) => t.estadoEntrega === "pendiente");
    }
    if (filtro === "entregadas") {
      return proximasTareas.filter((t) => t.estadoEntrega !== "pendiente");
    }
    return proximasTareas;
  }, [proximasTareas, filtro]);

  return (
    <Card className="border-border/70 overflow-hidden rounded-2xl shadow-xs">
      <CardHeader className="border-border/50 bg-muted/20 space-y-3 border-b pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <HugeiconsIcon icon={Task01Icon} className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">
                {esApoderado ? "Actividades y Tareas" : "Tus Actividades y Tareas"}
              </CardTitle>
              <CardDescription className="text-xs">
                Seguimiento de entregas y evaluaciones próximas
              </CardDescription>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="h-8 gap-1 rounded-xl text-xs">
            <Link href="/admin/aula-virtual">
              <span>Ir a mis aulas</span>
              <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" />
            </Link>
          </Button>
        </div>

        {proximasTareas.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "todas", label: "Todas", count: conteos.todas },
                { id: "pendientes", label: "Pendientes", count: conteos.pendientes },
                { id: "entregadas", label: "Entregadas", count: conteos.entregadas },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFiltro(tab.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  filtro === tab.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-background/80 text-muted-foreground hover:text-foreground border-border/60 border"
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-[10px] opacity-80">({tab.count})</span>
              </button>
            ))}
          </div>
        ) : null}
      </CardHeader>

      <CardContent className="p-4">
        {tareasFiltradas.length === 0 ? (
          <div className="text-muted-foreground bg-muted/20 flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed py-8 text-center text-xs">
            <p className="text-foreground font-semibold">
              {proximasTareas.length === 0
                ? esApoderado
                  ? "No tiene tareas asignadas por el momento"
                  : "¡Estás al día! Sin tareas asignadas"
                : "No hay tareas en esta categoría"}
            </p>
            <p>
              {esApoderado
                ? "Revise más tarde las publicaciones de los profesores."
                : "Revisa más tarde las publicaciones de tus profesores."}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {tareasFiltradas.map((tarea) => {
              const fechaObj = new Date(tarea.fechaLimite);
              const fechaValida = !isNaN(fechaObj.getTime());
              const vencida =
                tarea.estadoEntrega === "pendiente" && fechaValida && fechaObj.getTime() < ahoraMs;
              const fechaFormateada = fechaValida
                ? fechaObj.toLocaleDateString("es-PE", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : tarea.fechaLimite;
              const href = tarea.cursoSeccionId
                ? `/admin/aula-virtual/${tarea.cursoSeccionId}?tab=tareas&tareaId=${tarea.id}`
                : `/admin/aula-virtual?tareaId=${tarea.id}`;

              return (
                <div
                  key={tarea.id}
                  className="border-border/70 bg-card hover:border-primary/40 flex flex-col gap-3 rounded-xl border p-3.5 transition-all hover:shadow-xs sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-foreground truncate text-sm font-bold">
                        {tarea.titulo}
                      </span>
                      <Badge variant="secondary" className="text-[10px]">
                        {tarea.curso}
                      </Badge>
                    </div>
                    <p
                      className={`inline-flex items-center gap-1 text-xs ${
                        vencida
                          ? "font-medium text-rose-600 dark:text-rose-400"
                          : "text-muted-foreground"
                      }`}
                    >
                      <HugeiconsIcon icon={Clock01Icon} className="size-3.5 shrink-0" />
                      <span>
                        {vencida ? "Venció: " : "Vence: "}
                        {fechaFormateada}
                      </span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {tarea.estadoEntrega === "calificada" && tarea.nota !== null ? (
                      <Badge variant="success" className="text-xs">
                        Nota: {tarea.nota}/{tarea.puntajeMaximo}
                      </Badge>
                    ) : tarea.estadoEntrega === "entregada" ? (
                      <Badge variant="secondary" className="text-xs">
                        Entregada
                      </Badge>
                    ) : vencida ? (
                      <Badge variant="destructive" className="text-xs">
                        Vencida
                      </Badge>
                    ) : (
                      <Badge variant="warning" className="text-xs">
                        Pendiente
                      </Badge>
                    )}

                    <Button
                      asChild
                      size="sm"
                      variant={tarea.estadoEntrega === "pendiente" ? "default" : "outline"}
                      className="h-8 gap-1 rounded-xl text-xs"
                    >
                      <Link href={href}>
                        <span>{tarea.estadoEntrega === "pendiente" ? "Entregar" : "Ver"}</span>
                        <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" />
                      </Link>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

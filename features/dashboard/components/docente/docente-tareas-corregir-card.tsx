"use client";

import Link from "next/link";
import { ArrowRight01Icon, CheckmarkCircle02Icon, FileEditIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DocenteDashboardData } from "../../types/dashboard.types";

export function DocenteTareasCorregirCard({
  tareasPorCorregir,
}: {
  tareasPorCorregir: DocenteDashboardData["tareasPorCorregir"];
}) {
  return (
    <Card className="border-border/70 overflow-hidden rounded-2xl shadow-xs">
      <CardHeader className="border-border/50 border-b bg-amber-500/8 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <HugeiconsIcon icon={FileEditIcon} className="size-4" />
            </span>
            <div>
              <CardTitle className="text-sm font-bold">Tareas con Entregas Recientes</CardTitle>
              <CardDescription className="text-xs">
                Revisa y califica los envíos de tus estudiantes
              </CardDescription>
            </div>
          </div>

          <Button asChild variant="outline" size="sm" className="h-8 gap-1.5 rounded-xl text-xs">
            <Link href="/admin/aula-virtual">
              <span>Ir al Aula Virtual</span>
              <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" />
            </Link>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        {tareasPorCorregir.length === 0 ? (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/8 px-4 py-3.5 text-xs">
            <HugeiconsIcon
              icon={CheckmarkCircle02Icon}
              className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400"
            />
            <div>
              <p className="font-bold text-emerald-800 dark:text-emerald-200">
                ¡Todo calificado al día!
              </p>
              <p className="text-emerald-700/80 dark:text-emerald-300/80">
                No tienes entregas pendientes por revisar en este momento.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {tareasPorCorregir.map((tarea) => (
              <div
                key={tarea.id}
                className="border-border/70 bg-card flex flex-col justify-between overflow-hidden rounded-xl border shadow-2xs transition-all hover:-translate-y-0.5 hover:border-amber-500/50 hover:shadow-sm"
              >
                <div className="h-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500" />
                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-700 dark:text-amber-300">
                        {tarea.seccion}
                      </span>
                      <span className="text-muted-foreground truncate text-[11px] font-medium">
                        {tarea.curso}
                      </span>
                    </div>
                    <h3 className="text-foreground line-clamp-2 text-sm font-bold">
                      {tarea.titulo}
                    </h3>
                  </div>

                  <div className="border-border/50 mt-4 flex items-center justify-between border-t pt-3 text-xs">
                    <div>
                      <span className="text-muted-foreground block text-[10px] uppercase">
                        Entregas
                      </span>
                      <span className="text-foreground font-mono font-bold">
                        {tarea.entregadas} recibidas
                      </span>
                    </div>

                    <Button asChild size="sm" className="h-7.5 gap-1 rounded-lg px-3 text-xs">
                      <Link
                        href={
                          tarea.cursoSeccionId
                            ? `/admin/aula-virtual/${tarea.cursoSeccionId}/tareas/${tarea.id}`
                            : `/admin/aula-virtual?tareaId=${tarea.id}`
                        }
                      >
                        <span>Calificar</span>
                        <HugeiconsIcon icon={ArrowRight01Icon} className="size-3" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

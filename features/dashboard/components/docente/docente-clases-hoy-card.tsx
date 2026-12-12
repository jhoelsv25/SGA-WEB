"use client";

import Link from "next/link";
import {
  ArrowRight01Icon,
  BookOpen01Icon,
  Calendar03Icon,
  Clock01Icon,
  Location01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DocenteDashboardData } from "../../types/dashboard.types";

const PALETA_CURSOS = ["#2563eb", "#ea580c", "#059669", "#7c3aed", "#d97706", "#e11d48", "#0891b2"];

function colorDeCurso(nombre: string): string {
  let hash = 0;
  for (let i = 0; i < nombre.length; i++) {
    hash = (hash * 31 + nombre.charCodeAt(i)) % 10000;
  }
  return PALETA_CURSOS[Math.abs(hash) % PALETA_CURSOS.length]!;
}

function tonoEstado(estado: string): "success" | "warning" | "danger" | "info" | "neutral" {
  const e = estado.toLowerCase();
  if (e === "completada" || e === "cumplida") return "success";
  if (e === "en_curso") return "info";
  if (e === "parcial") return "warning";
  if (e === "no_cumplida") return "danger";
  return "neutral";
}

export function DocenteClasesHoyCard({
  sesionesHoy,
}: {
  sesionesHoy: DocenteDashboardData["sesionesHoy"];
}) {
  return (
    <Card className="border-border/70 overflow-hidden rounded-2xl shadow-xs">
      <CardHeader className="border-border/50 bg-primary/5 border-b pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-xl shadow-xs">
              <HugeiconsIcon icon={Calendar03Icon} className="size-4" />
            </span>
            <div>
              <CardTitle className="text-sm font-bold">Tus Clases de Hoy</CardTitle>
              <CardDescription className="text-xs">
                Horario en tiempo real y acceso rápido a tus sesiones
              </CardDescription>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="bg-background border-border/70 text-foreground rounded-full border px-2.5 py-0.5 text-xs font-bold tabular-nums">
              {sesionesHoy.length} {sesionesHoy.length === 1 ? "clase" : "clases"}
            </span>
            <Button asChild variant="outline" size="sm" className="h-7.5 gap-1 rounded-xl text-xs">
              <Link href="/admin/mi-horario">
                <span>Mi horario</span>
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        {sesionesHoy.length === 0 ? (
          <div className="border-border/60 bg-muted/20 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed py-10 text-center">
            <HugeiconsIcon icon={Clock01Icon} className="text-muted-foreground size-7 opacity-40" />
            <p className="text-foreground text-sm font-semibold">
              No tienes clases programadas para hoy
            </p>
            <p className="text-muted-foreground max-w-sm text-xs">
              Puedes revisar tu horario completo de la semana o adelantar la revisión de tareas en
              tus aulas virtuales.
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <Button
                asChild
                size="sm"
                variant="outline"
                className="h-8 gap-1.5 rounded-xl text-xs"
              >
                <Link href="/admin/mi-horario">
                  <HugeiconsIcon icon={Calendar03Icon} className="size-3.5" />
                  <span>Ver Mi horario</span>
                </Link>
              </Button>
              <Button asChild size="sm" className="h-8 gap-1.5 rounded-xl text-xs">
                <Link href="/admin/aula-virtual">
                  <HugeiconsIcon icon={BookOpen01Icon} className="size-3.5" />
                  <span>Ir a Mis aulas</span>
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {sesionesHoy.map((sesion) => {
              const color = colorDeCurso(sesion.curso);
              const enCurso = sesion.estado === "en_curso";
              return (
                <div
                  key={sesion.id}
                  className="border-border/70 bg-card hover:border-primary/40 flex flex-col justify-between gap-3 rounded-xl border p-3.5 shadow-2xs transition-all hover:shadow-sm"
                  style={{ borderLeftWidth: "4px", borderLeftColor: color }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-foreground truncate text-sm font-bold">{sesion.curso}</p>
                      <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                        <span
                          className="rounded-md px-2 py-0.5 font-mono font-bold"
                          style={{ backgroundColor: `${color}18`, color }}
                        >
                          {sesion.grado} {sesion.seccion}
                        </span>
                        {sesion.aula ? (
                          <span className="inline-flex items-center gap-1">
                            <HugeiconsIcon icon={Location01Icon} className="size-3" />
                            <span>{sesion.aula}</span>
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <StatusBadge tone={tonoEstado(sesion.estado)} size="sm" dot>
                      {enCurso ? "En curso" : sesion.estado.replace("_", " ")}
                    </StatusBadge>
                  </div>

                  <div className="border-border/50 flex items-center justify-between border-t pt-2.5 text-xs">
                    <span className="text-foreground inline-flex items-center gap-1.5 font-mono font-semibold">
                      <HugeiconsIcon
                        icon={Clock01Icon}
                        className="text-muted-foreground size-3.5"
                      />
                      <span>
                        {sesion.horaInicio} – {sesion.horaFin}
                      </span>
                    </span>

                    <Button
                      asChild
                      size="sm"
                      variant={enCurso ? "default" : "outline"}
                      className="h-7 gap-1 rounded-lg px-2.5 text-xs font-semibold"
                    >
                      <Link href="/admin/mi-clase">
                        <span>{enCurso ? "Ir a clase" : "Ver sesión"}</span>
                        <HugeiconsIcon icon={ArrowRight01Icon} className="size-3" />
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

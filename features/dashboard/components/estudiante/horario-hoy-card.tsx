"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight01Icon, Calendar03Icon, Clock01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { EstudianteDashboardData } from "../../types/dashboard.types";

const PALETA_CURSOS = [
  { bar: "bg-indigo-500", soft: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300" },
  { bar: "bg-emerald-500", soft: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" },
  { bar: "bg-amber-500", soft: "bg-amber-500/10 text-amber-700 dark:text-amber-300" },
  { bar: "bg-sky-500", soft: "bg-sky-500/10 text-sky-700 dark:text-sky-300" },
  { bar: "bg-violet-500", soft: "bg-violet-500/10 text-violet-700 dark:text-violet-300" },
  { bar: "bg-rose-500", soft: "bg-rose-500/10 text-rose-700 dark:text-rose-300" },
  { bar: "bg-teal-500", soft: "bg-teal-500/10 text-teal-700 dark:text-teal-300" },
  { bar: "bg-orange-500", soft: "bg-orange-500/10 text-orange-700 dark:text-orange-300" },
] as const;

function colorDeCurso(nombre: string) {
  let hash = 0;
  for (let i = 0; i < nombre.length; i++) {
    hash = (hash * 31 + nombre.charCodeAt(i)) >>> 0;
  }
  return PALETA_CURSOS[hash % PALETA_CURSOS.length];
}

function horaCorta(hora: string): string {
  const [h = "00", m = "00"] = hora.split(":");
  return `${h.padStart(2, "0")}:${m.padStart(2, "0")}`;
}

function minutosDesdeTexto(hora: string): number {
  const [h = 0, m = 0] = hora.split(":").map(Number);
  return h * 60 + m;
}

function minutosActualesLima(): number {
  const partes = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Lima",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const h = Number(partes.find((p) => p.type === "hour")?.value ?? 0);
  const m = Number(partes.find((p) => p.type === "minute")?.value ?? 0);
  return h * 60 + m;
}

export function HorarioHoyCard({
  horarioHoy,
  esApoderado,
}: {
  horarioHoy: EstudianteDashboardData["horarioHoy"];
  esApoderado: boolean;
}) {
  const ahoraMin = minutosActualesLima();
  const proximaId = React.useMemo(
    () => horarioHoy.find((c) => minutosDesdeTexto(c.horaInicio) > ahoraMin)?.id,
    [horarioHoy, ahoraMin],
  );

  return (
    <Card className="border-border/70 overflow-hidden rounded-2xl shadow-xs">
      <CardHeader className="border-border/50 bg-muted/20 border-b pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary/10 text-primary flex size-9 items-center justify-center rounded-xl">
              <HugeiconsIcon icon={Calendar03Icon} className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">Horario de Hoy</CardTitle>
              <CardDescription className="text-xs">
                {horarioHoy.length > 0
                  ? `${horarioHoy.length} clases programadas para hoy`
                  : "Jornada sin clases programadas"}
              </CardDescription>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="h-8 gap-1 rounded-xl text-xs">
            <Link href="/admin/mi-horario">
              <span>Horario completo</span>
              <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" />
            </Link>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-4">
        {horarioHoy.length === 0 ? (
          <div className="text-muted-foreground bg-muted/20 flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed py-8 text-center text-xs">
            <HugeiconsIcon icon={Clock01Icon} className="size-5 opacity-60" />
            <p className="font-medium">
              {esApoderado
                ? "No tiene clases programadas para hoy."
                : "No tienes clases programadas para hoy."}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {horarioHoy.map((clase) => {
              const ini = minutosDesdeTexto(clase.horaInicio);
              const fin = minutosDesdeTexto(clase.horaFin);
              const enCurso = ahoraMin >= ini && ahoraMin < fin;
              const finalizada = ahoraMin >= fin;
              const esProxima = clase.id === proximaId;
              const paleta = colorDeCurso(clase.curso);

              return (
                <div
                  key={clase.id}
                  className={`relative flex flex-wrap items-center justify-between gap-3 overflow-hidden rounded-xl border px-3.5 py-2.5 transition-all ${
                    enCurso
                      ? "border-emerald-500/50 bg-emerald-500/[0.06] shadow-2xs"
                      : finalizada
                        ? "border-border/50 bg-muted/20 opacity-75"
                        : "border-border/70 bg-card hover:border-primary/40 hover:shadow-2xs"
                  }`}
                >
                  <span className={`absolute inset-y-0 left-0 w-1 ${paleta.bar}`} />

                  <div className="min-w-0 flex-1 pl-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-foreground truncate text-sm font-bold">{clase.curso}</p>
                      {enCurso ? (
                        <Badge variant="success" className="h-4.5 px-1.5 text-[10px]">
                          En curso
                        </Badge>
                      ) : esProxima ? (
                        <Badge variant="secondary" className="h-4.5 px-1.5 text-[10px]">
                          Próxima
                        </Badge>
                      ) : null}
                    </div>
                    <p className="text-muted-foreground mt-0.5 truncate text-xs">
                      {clase.docente ? `Prof. ${clase.docente}` : "Docente asignado"}
                      {clase.aula ? ` · Aula ${clase.aula}` : ""}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-lg px-2.5 py-1 font-mono text-xs font-bold tabular-nums ${paleta.soft}`}
                  >
                    {horaCorta(clase.horaInicio)} – {horaCorta(clase.horaFin)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

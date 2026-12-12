"use client";

import * as React from "react";
import Link from "next/link";
import {
  BookOpen01Icon,
  Calendar03Icon,
  Clock01Icon,
  School01Icon,
  Search01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { DocenteDetalle } from "../../types/docentes.types";

const PALETA_FALLBACK = [
  "#ea580c",
  "#2563eb",
  "#059669",
  "#7c3aed",
  "#d97706",
  "#e11d48",
  "#0891b2",
];

function resolverColorCurso(nombre: string, colorHex: string | null): string {
  if (colorHex && /^#[0-9A-Fa-f]{6}$/.test(colorHex)) return colorHex;
  let hash = 0;
  for (let i = 0; i < nombre.length; i++) {
    hash = (hash * 31 + nombre.charCodeAt(i)) % 10000;
  }
  return PALETA_FALLBACK[Math.abs(hash) % PALETA_FALLBACK.length]!;
}

export function DocenteSeccionesTab({
  cargaActual,
  tutorias,
}: {
  cargaActual: DocenteDetalle["cargaActual"];
  tutorias: DocenteDetalle["tutorias"];
}) {
  const [busqueda, setBusqueda] = React.useState("");
  const [gradoFiltro, setGradoFiltro] = React.useState<string>("");

  const grados = React.useMemo(
    () =>
      Array.from(new Set(cargaActual.map((c) => `${c.gradoNumero}.°`))).sort((a, b) =>
        a.localeCompare(b, "es", { numeric: true }),
      ),
    [cargaActual],
  );

  const filtrados = React.useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return cargaActual.filter((c) => {
      if (gradoFiltro && `${c.gradoNumero}.°` !== gradoFiltro) return false;
      if (
        q &&
        !c.cursoNombre.toLowerCase().includes(q) &&
        !`${c.gradoNumero}.° ${c.seccionNombre}`.toLowerCase().includes(q) &&
        !c.gradoNombre.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [cargaActual, busqueda, gradoFiltro]);

  // Agrupar secciones por curso para evitar repetir tarjetas iguales
  const gruposPorCurso = React.useMemo(() => {
    const mapa = new Map<
      string,
      {
        cursoNombre: string;
        color: string;
        totalHoras: number;
        totalEstudiantes: number;
        secciones: DocenteDetalle["cargaActual"];
      }
    >();

    for (const item of filtrados) {
      const existente = mapa.get(item.cursoNombre);
      if (existente) {
        existente.secciones.push(item);
        existente.totalHoras += item.horasSemanales;
        existente.totalEstudiantes += item.totalEstudiantes;
      } else {
        mapa.set(item.cursoNombre, {
          cursoNombre: item.cursoNombre,
          color: resolverColorCurso(item.cursoNombre, item.colorHex),
          totalHoras: item.horasSemanales,
          totalEstudiantes: item.totalEstudiantes,
          secciones: [item],
        });
      }
    }

    return Array.from(mapa.values()).sort((a, b) => b.secciones.length - a.secciones.length);
  }, [filtrados]);

  const resumenTotales = React.useMemo(() => {
    const totalHoras = filtrados.reduce((acc, c) => acc + c.horasSemanales, 0);
    const totalAlumnos = filtrados.reduce((acc, c) => acc + c.totalEstudiantes, 0);
    return {
      cursosDistintos: gruposPorCurso.length,
      secciones: filtrados.length,
      totalHoras,
      totalAlumnos,
    };
  }, [filtrados, gruposPorCurso.length]);

  return (
    <div className="space-y-4">
      {/* Banner de tutorías asignadas */}
      {tutorias.length > 0 && (
        <div className="border-primary/25 bg-primary/5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="bg-primary/15 text-primary flex size-8 items-center justify-center rounded-xl">
              <HugeiconsIcon icon={School01Icon} className="size-4" />
            </span>
            <div>
              <p className="text-primary text-xs font-bold tracking-wide uppercase">
                Tutoría de sección
              </p>
              <p className="text-muted-foreground text-[11px]">
                Secciones a cargo del docente como tutor
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {tutorias.map((t) => (
              <Link
                key={t.seccionId}
                href={`/admin/horarios?gradoId=${t.gradoId}&seccionId=${t.seccionId}`}
                className="bg-card border-border/70 hover:border-primary flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold shadow-2xs transition-colors"
              >
                <span className="text-primary font-bold">
                  {t.gradoNumero}.° {t.seccionNombre}
                </span>
                <span className="text-muted-foreground font-normal">
                  · {t.totalEstudiantes} alumnos{t.aula ? ` · Aula ${t.aula}` : ""}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Barra de filtros + resumen compacto */}
      {cargaActual.length > 0 && (
        <div className="border-border/70 bg-card space-y-3 rounded-2xl border p-3.5 shadow-xs">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="relative max-w-sm min-w-56 flex-1">
              <HugeiconsIcon
                icon={Search01Icon}
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2"
              />
              <Input
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar curso o sección..."
                className="h-8.5 rounded-xl pl-8.5 text-xs"
              />
            </div>

            {grados.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setGradoFiltro("")}
                  className={cn(
                    "cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-all",
                    gradoFiltro === ""
                      ? "bg-primary text-primary-foreground shadow-2xs"
                      : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  Todos ({cargaActual.length})
                </button>
                {grados.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGradoFiltro(gradoFiltro === g ? "" : g)}
                    className={cn(
                      "cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-all",
                      gradoFiltro === g
                        ? "bg-primary text-primary-foreground shadow-2xs"
                        : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {g}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="border-border/50 text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 border-t pt-2.5 text-[11px]">
            <span>
              <strong className="text-foreground font-bold">
                {resumenTotales.cursosDistintos}
              </strong>{" "}
              {resumenTotales.cursosDistintos === 1 ? "asignatura" : "asignaturas"}
            </span>
            <span>·</span>
            <span>
              <strong className="text-foreground font-bold">{resumenTotales.secciones}</strong>{" "}
              {resumenTotales.secciones === 1 ? "sección" : "secciones"}
            </span>
            <span>·</span>
            <span>
              <strong className="text-foreground font-bold">{resumenTotales.totalAlumnos}</strong>{" "}
              estudiantes atendidos
            </span>
            <span>·</span>
            <span className="font-mono">
              <strong className="text-foreground font-bold">{resumenTotales.totalHoras} h</strong>
              /sem
            </span>
          </div>
        </div>
      )}

      {/* Grupos de cursos con acento de color y lista limpia de secciones */}
      {gruposPorCurso.length === 0 ? (
        <p className="border-border/70 bg-card text-muted-foreground rounded-2xl border border-dashed p-10 text-center text-sm">
          {cargaActual.length === 0
            ? "Este docente no tiene cursos ni secciones asignadas en el año lectivo vigente."
            : "No se encontraron cursos con los filtros aplicados."}
        </p>
      ) : (
        <div className="space-y-4">
          {gruposPorCurso.map((grupo) => (
            <section
              key={grupo.cursoNombre}
              className="border-border/70 bg-card overflow-hidden rounded-2xl border shadow-xs"
            >
              {/* Cabecera del curso con su color oficial */}
              <div
                className="border-border/60 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3"
                style={{
                  borderLeftWidth: "4px",
                  borderLeftColor: grupo.color,
                  background: `linear-gradient(90deg, ${grupo.color}12 0%, transparent 65%)`,
                }}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex size-8 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
                    style={{ backgroundColor: grupo.color }}
                  >
                    <HugeiconsIcon icon={BookOpen01Icon} className="size-4" />
                  </span>
                  <div>
                    <h3 className="text-foreground text-sm font-bold">{grupo.cursoNombre}</h3>
                    <p className="text-muted-foreground text-[11px]">
                      {grupo.secciones.length}{" "}
                      {grupo.secciones.length === 1 ? "sección asignada" : "secciones asignadas"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="bg-muted/70 text-foreground inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold tabular-nums">
                    <HugeiconsIcon
                      icon={UserGroupIcon}
                      className="text-muted-foreground size-3.5"
                    />
                    <span>{grupo.totalEstudiantes} alumnos</span>
                  </span>
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono font-bold tabular-nums"
                    style={{
                      backgroundColor: `${grupo.color}1a`,
                      color: grupo.color,
                    }}
                  >
                    <HugeiconsIcon icon={Clock01Icon} className="size-3.5" />
                    <span>{grupo.totalHoras} h/sem</span>
                  </span>
                </div>
              </div>

              {/* Lista limpia de secciones del curso */}
              <div className="divide-border/50 divide-y">
                {grupo.secciones.map((c) => (
                  <div
                    key={c.cursoSeccionId}
                    className="hover:bg-muted/20 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 transition-colors"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="inline-flex min-w-12 justify-center rounded-lg px-2 py-1 font-mono text-xs font-extrabold"
                        style={{
                          backgroundColor: `${grupo.color}18`,
                          color: grupo.color,
                        }}
                      >
                        {c.gradoNumero}.° {c.seccionNombre}
                      </span>
                      <div className="min-w-0">
                        <p className="text-foreground truncate text-xs font-semibold">
                          {c.gradoNombre} · Sección &ldquo;{c.seccionNombre}&rdquo;
                        </p>
                        <div className="text-muted-foreground mt-0.5 flex items-center gap-3 text-[11px]">
                          <span className="inline-flex items-center gap-1">
                            <HugeiconsIcon icon={UserGroupIcon} className="size-3" />
                            <span>{c.totalEstudiantes} alumnos</span>
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono font-semibold">
                            <HugeiconsIcon icon={Clock01Icon} className="size-3" />
                            <span>{c.horasSemanales} h/sem</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-7.5 gap-1.5 rounded-xl px-2.5 text-xs font-semibold"
                      >
                        <Link href={`/admin/aula-virtual/${c.cursoSeccionId}`}>
                          <HugeiconsIcon icon={BookOpen01Icon} className="size-3.5" />
                          <span>Aula virtual</span>
                        </Link>
                      </Button>
                      <Button
                        asChild
                        variant="ghost"
                        size="sm"
                        className="h-7.5 gap-1.5 rounded-xl px-2.5 text-xs font-semibold"
                      >
                        <Link
                          href={`/admin/horarios?gradoId=${c.gradoId}&seccionId=${c.seccionId}`}
                        >
                          <HugeiconsIcon icon={Calendar03Icon} className="size-3.5" />
                          <span>Horario</span>
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

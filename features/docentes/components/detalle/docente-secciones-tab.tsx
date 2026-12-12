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
import { cn, normalizarTexto } from "@/lib/utils";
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
    const q = normalizarTexto(busqueda.trim());
    return cargaActual.filter((c) => {
      if (gradoFiltro && `${c.gradoNumero}.°` !== gradoFiltro) return false;
      if (
        q &&
        !normalizarTexto(c.cursoNombre).includes(q) &&
        !normalizarTexto(`${c.gradoNumero}.° ${c.seccionNombre}`).includes(q) &&
        !normalizarTexto(c.gradoNombre).includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [cargaActual, busqueda, gradoFiltro]);

  const resumenTotales = React.useMemo(() => {
    const cursosDistintos = new Set(filtrados.map((c) => c.cursoNombre)).size;
    const totalHoras = filtrados.reduce((acc, c) => acc + c.horasSemanales, 0);
    const totalAlumnos = filtrados.reduce((acc, c) => acc + c.totalEstudiantes, 0);
    return {
      cursosDistintos,
      secciones: filtrados.length,
      totalHoras,
      totalAlumnos,
    };
  }, [filtrados]);

  return (
    <div className="space-y-4">
      {/* Banner de tutorías asignadas */}
      {tutorias.length > 0 && (
        <div className="border-primary/25 bg-primary/5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-xl shadow-xs">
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

      {/* Barra de búsqueda, filtros por grado y resumen */}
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

      {/* Grilla de tarjetas llamativas con cabecera a color por asignatura */}
      {filtrados.length === 0 ? (
        <p className="border-border/70 bg-card text-muted-foreground rounded-2xl border border-dashed p-10 text-center text-sm">
          {cargaActual.length === 0
            ? "Este docente no tiene cursos ni secciones asignadas en el año lectivo vigente."
            : "No se encontraron cursos con los filtros aplicados."}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {filtrados.map((c) => {
            const color = resolverColorCurso(c.cursoNombre, c.colorHex);
            return (
              <article
                key={c.cursoSeccionId}
                className="border-border/70 bg-card group flex flex-col overflow-hidden rounded-2xl border shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                {/* Cabecera visual a color del curso */}
                <div
                  className="relative overflow-hidden px-4 py-3.5 text-white"
                  style={{
                    background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`,
                  }}
                >
                  <div className="pointer-events-none absolute -right-4 -bottom-4 opacity-15">
                    <HugeiconsIcon icon={BookOpen01Icon} className="size-20" />
                  </div>

                  <div className="relative flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm leading-snug font-extrabold tracking-tight text-white">
                        {c.cursoNombre}
                      </h3>
                      <p className="mt-0.5 text-[11px] font-medium text-white/85">
                        {c.gradoNombre}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-white/20 px-2.5 py-1 font-mono text-xs font-extrabold text-white backdrop-blur-xs">
                      {c.gradoNumero}.° {c.seccionNombre}
                    </span>
                  </div>
                </div>

                {/* Cuerpo: métricas + acciones */}
                <div className="flex flex-1 flex-col justify-between gap-3.5 p-3.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="bg-muted/60 text-foreground inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-semibold tabular-nums">
                      <HugeiconsIcon
                        icon={UserGroupIcon}
                        className="text-muted-foreground size-3.5"
                      />
                      <span>{c.totalEstudiantes} alumnos</span>
                    </span>
                    <span
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono font-bold tabular-nums"
                      style={{
                        backgroundColor: `${color}18`,
                        color,
                      }}
                    >
                      <HugeiconsIcon icon={Clock01Icon} className="size-3.5" />
                      <span>{c.horasSemanales} h/sem</span>
                    </span>
                  </div>

                  <div className="border-border/50 grid grid-cols-2 gap-2 border-t pt-3">
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="h-8 gap-1.5 rounded-xl text-xs font-semibold"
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
                      className="bg-muted/40 hover:bg-muted h-8 gap-1.5 rounded-xl text-xs font-semibold"
                    >
                      <Link href={`/admin/horarios?gradoId=${c.gradoId}&seccionId=${c.seccionId}`}>
                        <HugeiconsIcon icon={Calendar03Icon} className="size-3.5" />
                        <span>Horario</span>
                      </Link>
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

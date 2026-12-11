"use client";

import * as React from "react";
import Link from "next/link";
import { Search01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { DocenteDetalle } from "../../types/docentes.types";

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

  return (
    <div className="space-y-4">
      {tutorias.length > 0 && (
        <div className="border-primary/25 bg-primary/5 rounded-2xl border p-4">
          <p className="text-primary text-xs font-bold tracking-wide uppercase">
            Tutoría de sección
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {tutorias.map((t) => (
              <Link
                key={t.seccionId}
                href={`/admin/horarios?gradoId=${t.gradoId}&seccionId=${t.seccionId}`}
                className="bg-card border-border/70 hover:border-primary flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors"
              >
                <span>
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

      {cargaActual.length > 0 && (
        <div className="border-border/70 bg-card flex flex-col justify-between gap-3 rounded-2xl border p-3.5 shadow-2xs sm:flex-row sm:items-center">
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
                  "cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-all",
                  gradoFiltro === ""
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "bg-muted/60 text-muted-foreground hover:text-foreground",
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
                    "cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-all",
                    gradoFiltro === g
                      ? "bg-primary text-primary-foreground shadow-2xs"
                      : "bg-muted/60 text-muted-foreground hover:text-foreground",
                  )}
                >
                  {g}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {filtrados.length === 0 ? (
        <p className="border-border/70 bg-card text-muted-foreground rounded-2xl border border-dashed p-8 text-center text-sm">
          {cargaActual.length === 0
            ? "Este docente no tiene cursos ni secciones asignadas en el año lectivo vigente."
            : "No se encontraron cursos con los filtros aplicados."}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filtrados.map((c) => (
            <div
              key={c.cursoSeccionId}
              className="border-border/70 bg-card flex flex-col justify-between gap-3 rounded-2xl border p-4 shadow-2xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-foreground text-sm font-bold">{c.cursoNombre}</p>
                  <span className="bg-primary/10 text-primary shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold">
                    {c.gradoNumero}.° {c.seccionNombre}
                  </span>
                </div>
                <p className="text-muted-foreground mt-1 text-xs">{c.gradoNombre}</p>
              </div>

              <div className="text-muted-foreground flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1">
                  <HugeiconsIcon icon={UserGroupIcon} className="size-3.5" />
                  <span>{c.totalEstudiantes} alumnos</span>
                </span>
                <span className="font-mono font-semibold">{c.horasSemanales} h/sem</span>
              </div>

              <div className="border-border/60 flex items-center gap-2 border-t pt-2.5">
                <Button asChild variant="outline" size="sm" className="h-7 flex-1 text-xs">
                  <Link href={`/admin/aula-virtual/${c.cursoSeccionId}`}>Aula virtual</Link>
                </Button>
                <Button asChild variant="ghost" size="sm" className="h-7 flex-1 text-xs">
                  <Link href={`/admin/horarios?gradoId=${c.gradoId}&seccionId=${c.seccionId}`}>
                    Ver horario
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

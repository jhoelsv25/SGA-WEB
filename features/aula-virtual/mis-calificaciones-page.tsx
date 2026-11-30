"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Award01Icon,
  BookOpen01Icon,
  CheckmarkCircle02Icon,
  Comment01Icon,
  SchoolReportCardIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { PageState } from "@/components/common/page-state";
import { SelectOption } from "@/components/common/select";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAnioLectivo } from "@/features/anio-escolar/anio-lectivo-context";
import { useSession } from "@/features/auth";
import { CursoNotasCard, tonoLiteral } from "./components/tabs/mis-notas-tab";
import { useMisHijos, useMisNotas } from "./hooks";
import type { CursoNotasEstudiante } from "./types";

type FiltroEstadoNotas = "todas" | "calificadas" | "con_retroalimentacion" | "pendientes";

function literalDePromedio(promedio: number): "AD" | "A" | "B" | "C" {
  if (promedio >= 17) return "AD";
  if (promedio >= 14) return "A";
  if (promedio >= 11) return "B";
  return "C";
}

export function MisCalificacionesPage() {
  const { data: sesion } = useSession();
  const { anio } = useAnioLectivo();

  const rolActivo = sesion?.user.activeRoleName ?? sesion?.user.roles?.[0] ?? "";
  const esApoderado = rolActivo === "Apoderado";

  const bimestres = React.useMemo(() => anio?.bimestres ?? [], [anio?.bimestres]);
  const bimestrePorDefecto = React.useMemo(() => {
    const enCurso = bimestres.find((b) => b.estado === "en_curso");
    return enCurso?.id ?? bimestres[0]?.id ?? "";
  }, [bimestres]);

  const [periodoElegido, setPeriodoElegido] = React.useState<string>("");
  const periodoId = periodoElegido || bimestrePorDefecto || undefined;

  const {
    data: hijos = [],
    isLoading: cargandoHijos,
    isError: errorHijos,
    error: errHijos,
    refetch: refetchHijos,
  } = useMisHijos(esApoderado);

  const [hijoElegido, setHijoElegido] = React.useState<string>("");
  const estudianteIdActivo = React.useMemo(() => {
    if (!esApoderado) return undefined;
    const existe = hijos.some((h) => h.estudianteId === hijoElegido);
    return existe ? hijoElegido : hijos[0]?.estudianteId;
  }, [esApoderado, hijos, hijoElegido]);

  const hijoActual = React.useMemo(
    () => hijos.find((h) => h.estudianteId === estudianteIdActivo) ?? null,
    [hijos, estudianteIdActivo],
  );

  const puedeConsultarNotas = !esApoderado || Boolean(estudianteIdActivo);
  const {
    data: cursos = [],
    isLoading: cargandoNotas,
    isError: errorNotas,
    error: errNotas,
    refetch: refetchNotas,
  } = useMisNotas(periodoId, estudianteIdActivo, puedeConsultarNotas);

  const [busqueda, setBusqueda] = React.useState("");
  const [filtroEstado, setFiltroEstado] = React.useState<FiltroEstadoNotas>("todas");

  const metricas = React.useMemo(() => {
    let totalTareas = 0;
    let calificadas = 0;
    let conRetro = 0;
    let devueltas = 0;
    let sumaNotasCurso = 0;
    let cursosConNota = 0;

    for (const c of cursos) {
      const tareas = c.tareas ?? [];
      totalTareas += tareas.length;
      let cursoTieneCalificada = false;
      for (const t of tareas) {
        if (t.nota !== null && t.nota !== undefined) {
          calificadas += 1;
          cursoTieneCalificada = true;
        }
        if (t.retroalimentacion) conRetro += 1;
        if (t.estadoEntrega === "devuelta") devueltas += 1;
      }
      if (cursoTieneCalificada && typeof c.notaFinal === "number") {
        sumaNotasCurso += c.notaFinal;
        cursosConNota += 1;
      }
    }

    const promedioGeneral = cursosConNota > 0 ? sumaNotasCurso / cursosConNota : null;
    return {
      totalCursos: cursos.length,
      cursosConNota,
      totalTareas,
      calificadas,
      conRetro,
      devueltas,
      promedioGeneral,
      literalGeneral: promedioGeneral !== null ? literalDePromedio(promedioGeneral) : null,
    };
  }, [cursos]);

  const cursosFiltrados = React.useMemo<CursoNotasEstudiante[]>(() => {
    const q = busqueda.trim().toLowerCase();

    return cursos
      .map((curso) => {
        const tareasBase = curso.tareas ?? [];
        const tareasFiltradas = tareasBase.filter((t) => {
          if (filtroEstado === "calificadas" && (t.nota === null || t.nota === undefined)) {
            return false;
          }
          if (filtroEstado === "con_retroalimentacion" && !t.retroalimentacion) {
            return false;
          }
          if (
            filtroEstado === "pendientes" &&
            !["sin_entregar", "devuelta", "en_progreso"].includes(t.estadoEntrega)
          ) {
            return false;
          }
          if (!q) return true;
          return (
            t.titulo.toLowerCase().includes(q) ||
            (t.retroalimentacion?.toLowerCase().includes(q) ?? false) ||
            curso.cursoNombre.toLowerCase().includes(q) ||
            (curso.docenteNombre?.toLowerCase().includes(q) ?? false)
          );
        });

        const coincideCurso =
          !q ||
          curso.cursoNombre.toLowerCase().includes(q) ||
          (curso.docenteNombre?.toLowerCase().includes(q) ?? false);

        if (filtroEstado === "todas" && coincideCurso && !q) {
          return curso;
        }
        if (tareasFiltradas.length === 0 && !(filtroEstado === "todas" && coincideCurso)) {
          return null;
        }
        return {
          ...curso,
          tareas: tareasFiltradas,
        };
      })
      .filter((c): c is CursoNotasEstudiante => c !== null);
  }, [cursos, busqueda, filtroEstado]);

  const opcionesBimestre = React.useMemo(
    () =>
      bimestres.map((b) => ({
        value: b.id,
        label: `Bimestre ${b.nombre}${b.estado === "en_curso" ? " (En curso)" : ""}`,
      })),
    [bimestres],
  );

  const isLoading = (esApoderado && cargandoHijos) || (puedeConsultarNotas && cargandoNotas);
  const isError = errorHijos || errorNotas;
  const error = errHijos ?? errNotas;

  return (
    <div className="animate-in fade-in-50 flex flex-col gap-6 duration-300">
      <PageHeader
        title={esApoderado ? "Calificaciones" : "Mis calificaciones"}
        description="Seguimiento de notas por curso, tareas calificadas y retroalimentación de tus docentes en el bimestre."
        icon={Award01Icon}
        breadcrumbs={[
          { label: "Inicio", href: "/admin/dashboard" },
          { label: esApoderado ? "Calificaciones" : "Mis calificaciones" },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" asChild className="gap-1.5">
              <Link href="/admin/aula-virtual">
                <HugeiconsIcon icon={BookOpen01Icon} size={15} />
                Mis aulas
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild className="gap-1.5">
              <Link href="/admin/mis-libretas">
                <HugeiconsIcon icon={SchoolReportCardIcon} size={15} />
                Libretas SIAGIE
              </Link>
            </Button>
          </div>
        }
      />

      <PageState
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => {
          if (esApoderado) void refetchHijos();
          if (puedeConsultarNotas) void refetchNotas();
        }}
        errorTitle="No se pudieron cargar las calificaciones"
      >
        {esApoderado && hijos.length === 0 ? (
          <EmptyState
            title="No hay estudiantes vinculados"
            description="Tu cuenta de apoderado aún no tiene estudiantes matriculados en el año académico activo."
            icon={Award01Icon}
          />
        ) : (
          <div className="space-y-6">
            {/* KPIs del bimestre */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="bg-card flex items-center justify-between rounded-xl border p-4 shadow-2xs">
                <div>
                  <p className="text-muted-foreground text-xs font-medium">Promedio general</p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-mono text-2xl font-black">
                      {metricas.promedioGeneral !== null
                        ? metricas.promedioGeneral.toFixed(2)
                        : "—"}
                    </span>
                    <span className="text-muted-foreground text-xs">/ 20</span>
                    {metricas.literalGeneral && (
                      <StatusBadge tone={tonoLiteral(metricas.literalGeneral)}>
                        {metricas.literalGeneral}
                      </StatusBadge>
                    )}
                  </div>
                </div>
                <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-lg">
                  <HugeiconsIcon icon={Award01Icon} size={20} />
                </div>
              </div>

              <div className="bg-card flex items-center justify-between rounded-xl border p-4 shadow-2xs">
                <div>
                  <p className="text-muted-foreground text-xs font-medium">Cursos evaluados</p>
                  <p className="mt-1 font-mono text-2xl font-bold">
                    {metricas.cursosConNota}
                    <span className="text-muted-foreground text-sm font-normal">
                      {" "}
                      / {metricas.totalCursos}
                    </span>
                  </p>
                </div>
                <div className="bg-muted text-muted-foreground flex size-10 items-center justify-center rounded-lg">
                  <HugeiconsIcon icon={BookOpen01Icon} size={20} />
                </div>
              </div>

              <div className="bg-card flex items-center justify-between rounded-xl border p-4 shadow-2xs">
                <div>
                  <p className="text-muted-foreground text-xs font-medium">
                    Actividades calificadas
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold">
                    {metricas.calificadas}
                    <span className="text-muted-foreground text-sm font-normal">
                      {" "}
                      / {metricas.totalTareas}
                    </span>
                  </p>
                </div>
                <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} size={20} />
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setFiltroEstado((prev) =>
                    prev === "con_retroalimentacion" ? "todas" : "con_retroalimentacion",
                  )
                }
                className={`bg-card flex items-center justify-between rounded-xl border p-4 text-left shadow-2xs transition-colors ${
                  filtroEstado === "con_retroalimentacion"
                    ? "border-primary ring-primary/20 ring-2"
                    : "hover:bg-muted/30"
                }`}
              >
                <div>
                  <p className="text-muted-foreground text-xs font-medium">Con retroalimentación</p>
                  <p className="mt-1 font-mono text-2xl font-bold">
                    {metricas.conRetro}
                    {metricas.devueltas > 0 && (
                      <span className="ml-2 text-xs font-semibold text-amber-600 dark:text-amber-400">
                        ({metricas.devueltas} devuelta{metricas.devueltas === 1 ? "" : "s"})
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex size-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <HugeiconsIcon icon={Comment01Icon} size={20} />
                </div>
              </button>
            </div>

            {/* Barra de filtros */}
            <div className="bg-card flex flex-col gap-3 rounded-xl border p-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                {esApoderado && hijos.length > 1 && (
                  <div className="w-full sm:w-64">
                    <SelectOption
                      options={hijos.map((h) => ({
                        value: h.estudianteId,
                        label: h.nombreCompleto,
                        description: `${h.gradoNombre} · ${h.seccionNombre}`,
                      }))}
                      value={estudianteIdActivo ?? ""}
                      onSelect={setHijoElegido}
                      placeholder="Elegir estudiante..."
                    />
                  </div>
                )}

                {esApoderado && hijos.length === 1 && hijoActual && (
                  <div className="bg-muted/50 inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs">
                    <span className="font-semibold">{hijoActual.nombreCompleto}</span>
                    <span className="text-muted-foreground">· {hijoActual.seccionNombre}</span>
                  </div>
                )}

                {opcionesBimestre.length > 0 && (
                  <div className="w-full sm:w-56">
                    <SelectOption
                      options={opcionesBimestre}
                      value={periodoId ?? ""}
                      onSelect={setPeriodoElegido}
                      placeholder="Bimestre"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      { id: "todas", label: "Todas" },
                      { id: "calificadas", label: "Calificadas" },
                      { id: "con_retroalimentacion", label: "Con comentarios" },
                      { id: "pendientes", label: "Pendientes" },
                    ] as const
                  ).map((opcion) => (
                    <button
                      key={opcion.id}
                      type="button"
                      onClick={() => setFiltroEstado(opcion.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        filtroEstado === opcion.id
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {opcion.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative w-full lg:w-72">
                <HugeiconsIcon
                  icon={Search01Icon}
                  size={15}
                  className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
                />
                <Input
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar curso, tarea o comentario..."
                  className="h-9 pl-9 text-xs"
                />
              </div>
            </div>

            {/* Listado de cursos */}
            {cursos.length === 0 ? (
              <EmptyState
                title="Sin cursos matriculados en este periodo"
                description="Cuando tengas cursos con actividades en este bimestre, sus calificaciones aparecerán aquí."
                icon={Award01Icon}
              />
            ) : cursosFiltrados.length === 0 ? (
              <div className="bg-card text-muted-foreground rounded-xl border border-dashed p-10 text-center text-sm">
                No se encontraron cursos ni actividades con los filtros aplicados.
              </div>
            ) : (
              <div className="space-y-5">
                {cursosFiltrados.map((item) => (
                  <CursoNotasCard key={item.cursoSeccionId} item={item} mostrarEnlaceAula />
                ))}
              </div>
            )}
          </div>
        )}
      </PageState>
    </div>
  );
}

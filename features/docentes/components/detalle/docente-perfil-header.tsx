"use client";

import { StatusBadge } from "@/components/common/status-badge";
import { UserAvatar } from "@/components/common/user-avatar";
import type { DocenteDetalle } from "../../types/docentes.types";

const ESTADO_DOCENTE_TONE: Record<string, "success" | "warning" | "danger"> = {
  activo: "success",
  licencia: "warning",
  cesado: "danger",
};

/** Columna lateral unificada del perfil docente: identidad, métricas clave y ficha personal/laboral. */
export function DocentePerfilHeader({ data }: { data: DocenteDetalle }) {
  const { docente, anioAcademico, cargaActual, tutorias, resumenSesiones, conteos } = data;
  const { persona } = docente;
  const totalCursos = conteos?.cursos ?? cargaActual.length;
  const totalTutorias = conteos?.tutorias ?? tutorias.length;
  const totalHorasPlan =
    conteos?.horasPlan ?? cargaActual.reduce((acc, c) => acc + c.horasSemanales, 0);

  return (
    <aside className="border-border/70 bg-card divide-border/60 divide-y overflow-hidden rounded-2xl border shadow-xs lg:sticky lg:top-6">
      {/* Identidad */}
      <div className="space-y-3 p-5">
        <div className="flex items-start gap-3.5">
          <UserAvatar name={persona.nombreCompleto} avatar={persona.fotoUrl ?? undefined} />
          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="text-foreground truncate text-base leading-tight font-bold">
              {persona.nombreCompleto}
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="bg-primary/10 text-primary rounded-md px-2 py-0.5 font-mono text-[11px] font-bold">
                {docente.codigo}
              </span>
              <StatusBadge tone={ESTADO_DOCENTE_TONE[docente.estado] ?? "neutral"} dot size="sm">
                {docente.estado}
              </StatusBadge>
            </div>
            <p className="text-muted-foreground text-xs">
              {docente.especialidad || "Docente"}
              {docente.cargoVigente ? ` · ${docente.cargoVigente}` : ""}
            </p>
          </div>
        </div>

        {/* Métricas compactas 2x2 integradas */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="bg-muted/40 rounded-xl px-3 py-2">
            <p className="text-muted-foreground text-[10px] font-semibold uppercase">Cursos</p>
            <p className="text-foreground text-lg font-black tabular-nums">{totalCursos}</p>
            <p className="text-muted-foreground truncate text-[10px]">
              {totalTutorias > 0 ? `Tutor (${totalTutorias})` : "Sin tutoría"}
            </p>
          </div>

          <div className="bg-muted/40 rounded-xl px-3 py-2">
            <p className="text-muted-foreground text-[10px] font-semibold uppercase">Horas</p>
            <p className="text-foreground text-lg font-black tabular-nums">
              {totalHorasPlan}
              <span className="text-muted-foreground text-xs font-medium">
                /{docente.jornadaHoras}h
              </span>
            </p>
            <p className="text-muted-foreground truncate text-[10px] capitalize">
              {docente.tipoContrato}
            </p>
          </div>

          <div className="rounded-xl bg-emerald-500/10 px-3 py-2">
            <p className="text-[10px] font-semibold text-emerald-700 uppercase dark:text-emerald-400">
              Cumplidas
            </p>
            <p className="text-lg font-black text-emerald-700 tabular-nums dark:text-emerald-400">
              {resumenSesiones.cumplidas}
            </p>
            <p className="text-[10px] text-emerald-700/80 dark:text-emerald-400/80">
              de {resumenSesiones.total} sesiones
            </p>
          </div>

          <div
            className={`rounded-xl px-3 py-2 ${
              resumenSesiones.noCumplidas > 0 ? "bg-rose-500/10" : "bg-muted/40"
            }`}
          >
            <p className="text-muted-foreground text-[10px] font-semibold uppercase">
              No cumplidas
            </p>
            <p
              className={`text-lg font-black tabular-nums ${
                resumenSesiones.noCumplidas > 0
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-foreground"
              }`}
            >
              {resumenSesiones.noCumplidas}
            </p>
            <p className="text-muted-foreground truncate text-[10px]">
              {resumenSesiones.minutosPerdidos} min perdidos
            </p>
          </div>
        </div>
      </div>

      {/* Datos personales y laborales */}
      <div className="space-y-3 p-5 text-xs">
        <p className="text-muted-foreground text-[11px] font-bold tracking-wide uppercase">
          Ficha e información
        </p>
        <dl className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Documento</dt>
            <dd className="text-foreground font-mono font-semibold">
              {persona.tipoDocumento.toUpperCase()} {persona.numeroDocumento}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Teléfono</dt>
            <dd className="text-foreground font-medium">{persona.telefono || "—"}</dd>
          </div>
          <div className="flex items-start justify-between gap-2">
            <dt className="text-muted-foreground shrink-0">Correo</dt>
            <dd className="text-foreground truncate text-right font-medium">
              {persona.correo || "—"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Ingreso</dt>
            <dd className="text-foreground font-mono font-medium">{docente.fechaIngreso}</dd>
          </div>
          {docente.tituloProfesional && (
            <div className="flex items-start justify-between gap-2">
              <dt className="text-muted-foreground shrink-0">Título</dt>
              <dd className="text-foreground text-right font-medium">
                {docente.tituloProfesional}
              </dd>
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Usuario</dt>
            <dd className="text-foreground font-mono font-medium">
              {docente.usuario?.nombreUsuario || "Sin cuenta"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Kiosko</dt>
            <dd className="text-foreground font-mono font-medium">
              {docente.credencial?.codigo || "Sin credencial"}
            </dd>
          </div>
          {anioAcademico && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-muted-foreground">Año lectivo</dt>
              <dd className="text-foreground font-semibold">{anioAcademico.anio}</dd>
            </div>
          )}
        </dl>
      </div>
    </aside>
  );
}

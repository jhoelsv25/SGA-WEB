"use client";

import {
  AlertCircleIcon,
  BookOpen01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { StatusBadge } from "@/components/common/status-badge";
import { UserAvatar } from "@/components/common/user-avatar";
import type { DocenteDetalle } from "../../types/docentes.types";

const ESTADO_DOCENTE_TONE: Record<string, "success" | "warning" | "danger"> = {
  activo: "success",
  licencia: "warning",
  cesado: "danger",
};

export function DocentePerfilHeader({ data }: { data: DocenteDetalle }) {
  const { docente, anioAcademico, cargaActual, tutorias, resumenSesiones } = data;
  const { persona } = docente;
  const totalHorasPlan = cargaActual.reduce((acc, c) => acc + c.horasSemanales, 0);

  return (
    <div className="space-y-4">
      <section className="border-border/70 bg-card flex flex-col justify-between gap-4 rounded-2xl border p-5 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <UserAvatar name={persona.nombreCompleto} avatar={persona.fotoUrl ?? undefined} />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-foreground text-lg font-bold">{persona.nombreCompleto}</h2>
              <span className="bg-primary/10 text-primary rounded-md px-2 py-0.5 font-mono text-xs font-bold">
                {docente.codigo}
              </span>
              <StatusBadge tone={ESTADO_DOCENTE_TONE[docente.estado] ?? "neutral"} dot>
                {docente.estado}
              </StatusBadge>
            </div>
            <p className="text-muted-foreground text-xs">
              <span className="font-mono uppercase">{persona.tipoDocumento}</span>:{" "}
              {persona.numeroDocumento}
              {docente.especialidad ? ` · ${docente.especialidad}` : ""}
              {docente.cargoVigente ? ` · ${docente.cargoVigente}` : ""}
            </p>
            <p className="text-muted-foreground text-xs">
              Contrato:{" "}
              <span className="text-foreground font-medium capitalize">{docente.tipoContrato}</span>{" "}
              · Jornada:{" "}
              <span className="text-foreground font-medium">{docente.jornadaHoras} h/sem</span>
              {anioAcademico ? ` · Año lectivo ${anioAcademico.anio}` : ""}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="border-border/80 bg-card rounded-2xl border p-4 shadow-xs">
          <span className="text-muted-foreground flex items-center justify-between text-xs font-semibold uppercase">
            <span>Cursos / Secciones</span>
            <HugeiconsIcon icon={BookOpen01Icon} className="text-primary size-4" />
          </span>
          <p className="text-foreground mt-1 text-2xl font-black tabular-nums">
            {cargaActual.length}
          </p>
          <span className="text-muted-foreground text-[11px]">
            {tutorias.length > 0
              ? `Tutor en ${tutorias.length} ${tutorias.length === 1 ? "sección" : "secciones"}`
              : "Sin tutoría asignada"}
          </span>
        </div>

        <div className="border-border/80 bg-card rounded-2xl border p-4 shadow-xs">
          <span className="text-muted-foreground flex items-center justify-between text-xs font-semibold uppercase">
            <span>Horas en horario</span>
            <HugeiconsIcon icon={Clock01Icon} className="text-primary size-4" />
          </span>
          <p className="text-foreground mt-1 text-2xl font-black tabular-nums">
            {totalHorasPlan} h
          </p>
          <span className="text-muted-foreground text-[11px]">
            Jornada contratada: {docente.jornadaHoras} h
          </span>
        </div>

        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 shadow-xs">
          <span className="flex items-center justify-between text-xs font-semibold text-emerald-700 uppercase dark:text-emerald-400">
            <span>Sesiones cumplidas</span>
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" />
          </span>
          <p className="mt-1 text-2xl font-black text-emerald-700 tabular-nums dark:text-emerald-400">
            {resumenSesiones.cumplidas}
          </p>
          <span className="text-[11px] text-emerald-600/80 dark:text-emerald-400/80">
            De {resumenSesiones.total} sesiones registradas
          </span>
        </div>

        <div
          className={`rounded-2xl border p-4 shadow-xs ${
            resumenSesiones.noCumplidas > 0
              ? "border-rose-500/30 bg-rose-500/5"
              : "border-border/80 bg-card"
          }`}
        >
          <span className="text-muted-foreground flex items-center justify-between text-xs font-semibold uppercase">
            <span>No cumplidas</span>
            <HugeiconsIcon
              icon={AlertCircleIcon}
              className={`size-4 ${resumenSesiones.noCumplidas > 0 ? "text-rose-500" : "text-emerald-500"}`}
            />
          </span>
          <p
            className={`mt-1 text-2xl font-black tabular-nums ${
              resumenSesiones.noCumplidas > 0
                ? "text-rose-600 dark:text-rose-400"
                : "text-foreground"
            }`}
          >
            {resumenSesiones.noCumplidas}
          </p>
          <span className="text-muted-foreground text-[11px]">
            {resumenSesiones.minutosPerdidos} min perdidos acumulados
          </span>
        </div>
      </div>
    </div>
  );
}

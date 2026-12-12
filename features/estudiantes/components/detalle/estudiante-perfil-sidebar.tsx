"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  BookOpen01Icon,
  Copy01Icon,
  Hospital01Icon,
  IdIcon,
  Key01Icon,
  PrinterIcon,
  RefreshIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/formatters/date";
import { getInitials } from "@/lib/utils";
import type { EstudianteDetalleResponse } from "../../types/estudiante-detalle.types";
import { calcularEdad } from "../../utils/edad.util";

const ESTADO_ESTUDIANTE_TONE: Record<string, "success" | "warning" | "danger" | "info"> = {
  activo: "success",
  trasladado: "warning",
  retirado: "danger",
  egresado: "info",
};

const ESTADO_DOT_CLASS: Record<string, string> = {
  activo: "bg-emerald-500",
  trasladado: "bg-amber-500",
  retirado: "bg-rose-500",
  egresado: "bg-sky-500",
};

function copiarAlPortapapeles(texto: string, etiqueta: string) {
  void navigator.clipboard.writeText(texto);
  toast.success(`${etiqueta} copiado`, { description: texto });
}

function FilaDato({
  label,
  valor,
  mono = false,
}: {
  label: string;
  valor: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-3 py-1">
      <dt className="text-muted-foreground shrink-0">{label}</dt>
      <dd
        className={`text-foreground min-w-0 text-right font-medium break-words ${
          mono ? "font-mono" : ""
        }`}
      >
        {valor ?? <span className="text-muted-foreground/60">—</span>}
      </dd>
    </div>
  );
}

function EstudianteFotoPerfil({
  nombre,
  fotoUrl,
  estado,
}: {
  nombre: string;
  fotoUrl?: string | null;
  estado: string;
}) {
  const [failedUrl, setFailedUrl] = React.useState<string | null>(null);
  const mostrarFoto = Boolean(fotoUrl && failedUrl !== fotoUrl);

  return (
    <div className="relative mx-auto size-24 shrink-0">
      <div className="border-background ring-primary/15 bg-primary/10 text-primary flex size-24 items-center justify-center overflow-hidden rounded-2xl border-4 shadow-md ring-1">
        {mostrarFoto && fotoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={fotoUrl}
            alt={nombre}
            onError={() => setFailedUrl(fotoUrl)}
            className="size-full object-cover"
          />
        ) : (
          <span className="text-2xl font-black tracking-tight">{getInitials(nombre)}</span>
        )}
      </div>
      <span
        title={`Estado: ${estado}`}
        className={`border-card absolute -right-1 -bottom-1 size-4 rounded-full border-2 shadow-xs ${
          ESTADO_DOT_CLASS[estado] ?? "bg-muted-foreground"
        }`}
      />
    </div>
  );
}

interface EstudiantePerfilSidebarProps {
  data: EstudianteDetalleResponse;
  onAbrirCarnet: () => void;
  onAbrirReemitir: () => void;
}

export function EstudiantePerfilSidebar({
  data,
  onAbrirCarnet,
  onAbrirReemitir,
}: EstudiantePerfilSidebarProps) {
  const {
    estudiante,
    anioAcademico,
    matriculaActual,
    resumenAsistencia,
    resumenTareas,
    resumenConducta,
  } = data;
  const { persona } = estudiante;
  const edad = calcularEdad(persona.fechaNacimiento);
  const residencia = [persona.direccion, persona.distrito].filter(Boolean).join(" · ");

  return (
    <aside className="border-border/70 bg-card divide-border/60 divide-y overflow-hidden rounded-2xl border shadow-xs lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto">
      {/* Cabecera visual con foto destacada + identidad + KPIs */}
      <div>
        <div className="from-primary/15 via-primary/5 to-background h-16 bg-gradient-to-b" />
        <div className="-mt-12 px-5 pb-5">
          <EstudianteFotoPerfil
            nombre={persona.nombreCompleto}
            fotoUrl={persona.fotoUrl}
            estado={estudiante.estado}
          />

          <div className="mt-3 text-center">
            <h2 className="text-foreground text-base leading-snug font-bold">
              {persona.nombreCompleto}
            </h2>
            <p className="text-muted-foreground mt-0.5 text-xs">
              {matriculaActual
                ? `${matriculaActual.gradoNombre} · Sección "${matriculaActual.seccionNombre}"`
                : "Sin matrícula vigente"}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => copiarAlPortapapeles(estudiante.codigo, "Código SIAGIE")}
                title="Copiar código SIAGIE"
                className="bg-primary/10 text-primary hover:bg-primary/15 inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold transition-colors"
              >
                <span>{estudiante.codigo}</span>
                <HugeiconsIcon icon={Copy01Icon} className="size-3 opacity-75" />
              </button>
              <StatusBadge
                tone={ESTADO_ESTUDIANTE_TONE[estudiante.estado] ?? "neutral"}
                size="sm"
                dot
              >
                {estudiante.estado}
              </StatusBadge>
            </div>
          </div>

          {/* 4 KPIs compactos */}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="border-border/60 bg-muted/25 rounded-xl border px-3 py-2">
              <p className="text-muted-foreground text-[10px] font-semibold uppercase">Sección</p>
              <p className="text-foreground mt-0.5 truncate text-sm font-black">
                {matriculaActual
                  ? `${matriculaActual.gradoNumero}.° ${matriculaActual.seccionNombre}`
                  : "—"}
              </p>
              <p className="text-muted-foreground truncate text-[10px]">
                {matriculaActual?.aula
                  ? `Aula ${matriculaActual.aula}`
                  : `Año ${anioAcademico?.anio ?? "—"}`}
              </p>
            </div>

            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-3 py-2">
              <p className="text-[10px] font-semibold text-emerald-700 uppercase dark:text-emerald-300">
                Asistencia
              </p>
              <p className="mt-0.5 text-base font-black text-emerald-700 tabular-nums dark:text-emerald-300">
                {resumenAsistencia.total > 0 ? `${resumenAsistencia.porcentajeAsistencia}%` : "—"}
              </p>
              <p className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80">
                {resumenAsistencia.total} registros
              </p>
            </div>

            <div className="rounded-xl border border-sky-500/25 bg-sky-500/5 px-3 py-2">
              <p className="text-[10px] font-semibold text-sky-700 uppercase dark:text-sky-300">
                Tareas
              </p>
              <p className="mt-0.5 text-base font-black text-sky-700 tabular-nums dark:text-sky-300">
                {resumenTareas.entregadas}
                <span className="text-xs font-semibold opacity-70">/{resumenTareas.total}</span>
              </p>
              <p className="text-[10px] text-sky-700/80 dark:text-sky-300/80">
                {resumenTareas.promedioNota !== null
                  ? `Prom. ${resumenTareas.promedioNota}`
                  : `${resumenTareas.pendientes} pend.`}
              </p>
            </div>

            <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 px-3 py-2">
              <p className="text-[10px] font-semibold text-amber-700 uppercase dark:text-amber-300">
                Conducta
              </p>
              <p className="mt-0.5 text-base font-black text-amber-700 tabular-nums dark:text-amber-300">
                {resumenConducta.meritos}
                <span className="text-xs font-semibold opacity-70">
                  {" "}
                  / {resumenConducta.faltas}
                </span>
              </p>
              <p className="text-[10px] text-amber-700/80 dark:text-amber-300/80">
                méritos · faltas
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Datos personales */}
      <div className="px-5 py-3.5 text-xs">
        <p className="text-muted-foreground mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase">
          <HugeiconsIcon icon={UserIcon} className="size-3.5" />
          <span>Datos personales</span>
        </p>
        <dl className="divide-border/40 divide-y">
          <FilaDato
            label="Documento"
            valor={
              <button
                type="button"
                onClick={() => copiarAlPortapapeles(persona.numeroDocumento, "Documento")}
                className="hover:text-primary inline-flex cursor-pointer items-center gap-1 transition-colors"
              >
                <span>
                  {persona.tipoDocumento.toUpperCase()} {persona.numeroDocumento}
                </span>
                <HugeiconsIcon icon={Copy01Icon} className="size-3 opacity-60" />
              </button>
            }
            mono
          />
          <FilaDato
            label="Sexo"
            valor={persona.sexo === "M" ? "Masculino" : persona.sexo === "F" ? "Femenino" : null}
          />
          <FilaDato
            label="Nacimiento"
            valor={
              persona.fechaNacimiento
                ? `${formatDate(persona.fechaNacimiento, "dd/MM/yyyy")}${edad !== null ? ` (${edad} años)` : ""}`
                : null
            }
            mono
          />
          <FilaDato label="Celular" valor={persona.celular} mono />
          <FilaDato label="Correo" valor={persona.correo} />
          <FilaDato label="Residencia" valor={residencia || null} />
        </dl>
      </div>

      {/* Ficha escolar y matrícula */}
      <div className="px-5 py-3.5 text-xs">
        <p className="text-muted-foreground mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase">
          <HugeiconsIcon icon={BookOpen01Icon} className="size-3.5" />
          <span>Ficha escolar</span>
        </p>
        <dl className="divide-border/40 divide-y">
          <FilaDato
            label="Año lectivo"
            valor={anioAcademico ? `${anioAcademico.anio}` : null}
            mono
          />
          <FilaDato
            label="Matrícula"
            valor={matriculaActual ? `${matriculaActual.codigo} (${matriculaActual.tipo})` : null}
            mono
          />
          <FilaDato
            label="Tutor"
            valor={
              matriculaActual?.tutorId && matriculaActual.tutorNombre ? (
                <Link
                  href={`/admin/docentes/${matriculaActual.tutorId}`}
                  className="text-primary font-semibold hover:underline"
                >
                  {matriculaActual.tutorNombre}
                </Link>
              ) : (
                matriculaActual?.tutorNombre
              )
            }
          />
          <FilaDato
            label="Ingreso"
            valor={
              estudiante.fechaIngreso ? formatDate(estudiante.fechaIngreso, "dd/MM/yyyy") : null
            }
            mono
          />
          <FilaDato label="Lengua materna" valor={estudiante.lenguaMaterna || "Castellano"} />
          <FilaDato label="Religión" valor={estudiante.religion} />
          {matriculaActual?.colegioProcedencia ? (
            <FilaDato label="Procedencia" valor={matriculaActual.colegioProcedencia} />
          ) : null}
        </dl>
      </div>

      {/* Salud y condiciones médicas */}
      <div className="px-5 py-3.5 text-xs">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-muted-foreground flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase">
            <HugeiconsIcon icon={Hospital01Icon} className="size-3.5" />
            <span>Salud</span>
          </p>
          {estudiante.tieneDiscapacidad ? (
            <StatusBadge tone="warning" size="sm">
              Discapacidad
            </StatusBadge>
          ) : null}
        </div>
        {estudiante.tieneDiscapacidad && estudiante.detalleDiscapacidad ? (
          <div className="mb-2 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-800 dark:text-amber-200">
            {estudiante.detalleDiscapacidad}
          </div>
        ) : null}
        <dl className="divide-border/40 divide-y">
          <FilaDato label="Grupo sanguíneo" valor={estudiante.grupoSanguineo} mono />
          <FilaDato label="Seguro" valor={estudiante.seguroSalud} />
          <FilaDato label="Alergias" valor={estudiante.alergias} />
          <FilaDato label="Condiciones" valor={estudiante.condicionesMedicas} />
        </dl>
      </div>

      {/* Credencial y Aula Virtual */}
      <div className="px-5 py-3.5 text-xs">
        <p className="text-muted-foreground mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase">
          <HugeiconsIcon icon={Key01Icon} className="size-3.5" />
          <span>Credencial y acceso</span>
        </p>
        <dl className="divide-border/40 divide-y">
          <FilaDato
            label="Usuario"
            valor={
              estudiante.usuario?.nombreUsuario ? (
                <button
                  type="button"
                  onClick={() => copiarAlPortapapeles(estudiante.usuario!.nombreUsuario, "Usuario")}
                  className="hover:text-primary inline-flex cursor-pointer items-center gap-1.5 transition-colors"
                >
                  <span>{estudiante.usuario.nombreUsuario}</span>
                  <StatusBadge
                    tone={estudiante.usuario.estado === "activo" ? "success" : "neutral"}
                    size="sm"
                  >
                    {estudiante.usuario.estado}
                  </StatusBadge>
                </button>
              ) : (
                "Sin cuenta"
              )
            }
            mono
          />
          <FilaDato
            label="Credencial"
            valor={
              estudiante.credencial?.codigo ? (
                <button
                  type="button"
                  onClick={() =>
                    copiarAlPortapapeles(estudiante.credencial!.codigo, "Código de credencial")
                  }
                  className="hover:text-primary inline-flex cursor-pointer items-center gap-1.5 transition-colors"
                >
                  <span>{estudiante.credencial.codigo}</span>
                  <StatusBadge
                    tone={estudiante.credencial.activa ? "success" : "neutral"}
                    size="sm"
                  >
                    {estudiante.credencial.activa ? "Activa" : "Inactiva"}
                  </StatusBadge>
                </button>
              ) : (
                "Sin credencial"
              )
            }
            mono
          />
        </dl>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onAbrirCarnet}
            className="h-8 gap-1.5 rounded-xl text-xs"
          >
            <HugeiconsIcon icon={PrinterIcon} className="size-3.5" />
            <span>Ver QR</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onAbrirReemitir}
            className="h-8 gap-1.5 rounded-xl text-xs"
          >
            <HugeiconsIcon icon={RefreshIcon} className="size-3.5" />
            <span>Reemitir</span>
          </Button>
        </div>

        <div className="border-border/50 text-muted-foreground mt-3 flex items-center justify-between border-t pt-2.5 text-[10px]">
          <span className="inline-flex items-center gap-1">
            <HugeiconsIcon icon={IdIcon} className="size-3" />
            <span>Inscrito</span>
          </span>
          <span className="font-mono">{formatDate(estudiante.creadoEn, "dd/MM/yyyy")}</span>
        </div>
      </div>
    </aside>
  );
}

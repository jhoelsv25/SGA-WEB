"use client";

import * as React from "react";
import { Briefcase01Icon, Key01Icon, UserIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { StatusBadge } from "@/components/common/status-badge";
import { getInitials } from "@/lib/utils";
import type { DocenteDetalle } from "../../types/docentes.types";

const ESTADO_DOCENTE_TONE: Record<string, "success" | "warning" | "danger"> = {
  activo: "success",
  licencia: "warning",
  cesado: "danger",
};

const ESTADO_DOT_CLASS: Record<string, string> = {
  activo: "bg-emerald-500",
  licencia: "bg-amber-500",
  cesado: "bg-rose-500",
};

function calcularEdad(fechaIso?: string | null): number | null {
  if (!fechaIso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(fechaIso);
  if (!match) return null;
  const anio = Number(match[1]);
  const mes = Number(match[2]) - 1;
  const dia = Number(match[3]);
  const hoy = new Date();
  let edad = hoy.getFullYear() - anio;
  if (hoy.getMonth() < mes || (hoy.getMonth() === mes && hoy.getDate() < dia)) {
    edad -= 1;
  }
  return edad >= 0 ? edad : null;
}

function formatearFechaCorta(fechaIso?: string | null): string | null {
  if (!fechaIso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(fechaIso);
  if (!match) return fechaIso;
  return `${match[3]}/${match[2]}/${match[1]}`;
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

function DocenteFotoPerfil({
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

/** Columna lateral unificada del perfil docente: foto destacada, identidad, métricas y ficha completa. */
export function DocentePerfilHeader({ data }: { data: DocenteDetalle }) {
  const { docente, anioAcademico, cargaActual, tutorias, resumenSesiones, conteos } = data;
  const { persona } = docente;
  const totalCursos = conteos?.cursos ?? cargaActual.length;
  const totalTutorias = conteos?.tutorias ?? tutorias.length;
  const totalHorasPlan =
    conteos?.horasPlan ?? cargaActual.reduce((acc, c) => acc + c.horasSemanales, 0);

  const edad = calcularEdad(persona.fechaNacimiento);
  const fechaNacFmt = formatearFechaCorta(persona.fechaNacimiento);
  const residencia = [persona.direccion, persona.distrito].filter(Boolean).join(" · ");

  return (
    <aside className="border-border/70 bg-card divide-border/60 divide-y overflow-hidden rounded-2xl border shadow-xs lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto">
      {/* Cabecera visual con foto destacada + identidad */}
      <div>
        <div className="from-primary/15 via-primary/5 h-16 bg-gradient-to-br to-transparent" />
        <div className="-mt-12 space-y-4 px-5 pb-5">
          <div className="flex flex-col items-center text-center">
            <DocenteFotoPerfil
              nombre={persona.nombreCompleto}
              fotoUrl={persona.fotoUrl}
              estado={docente.estado}
            />

            <h2 className="text-foreground mt-3 text-base leading-snug font-bold">
              {persona.nombreCompleto}
            </h2>

            <p className="text-muted-foreground mt-0.5 text-xs">
              {docente.especialidad || "Docente"}
              {docente.cargoVigente ? ` · ${docente.cargoVigente}` : ""}
            </p>

            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
              <span className="bg-primary/10 text-primary rounded-md px-2 py-0.5 font-mono text-[11px] font-bold">
                {docente.codigo}
              </span>
              <StatusBadge tone={ESTADO_DOCENTE_TONE[docente.estado] ?? "neutral"} dot size="sm">
                {docente.estado}
              </StatusBadge>
            </div>
          </div>

          {/* Métricas compactas 2x2 integradas */}
          <div className="grid grid-cols-2 gap-2">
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
      </div>

      {/* 1. Datos personales y contacto */}
      <div className="space-y-2 p-5 text-xs">
        <div className="text-muted-foreground flex items-center gap-1.5 text-[11px] font-bold tracking-wide uppercase">
          <HugeiconsIcon icon={UserIcon} className="text-primary size-3.5" />
          <span>Datos personales</span>
        </div>
        <dl className="divide-border/40 divide-y">
          <FilaDato
            label="Documento"
            valor={`${persona.tipoDocumento.toUpperCase()} ${persona.numeroDocumento}`}
            mono
          />
          <FilaDato
            label="Sexo"
            valor={persona.sexo === "F" ? "Femenino" : persona.sexo === "M" ? "Masculino" : null}
          />
          <FilaDato
            label="Nacimiento"
            valor={
              fechaNacFmt ? (
                <span>
                  {fechaNacFmt}
                  {edad !== null ? (
                    <span className="text-muted-foreground ml-1 font-normal">({edad} años)</span>
                  ) : null}
                </span>
              ) : null
            }
            mono
          />
          <FilaDato label="Celular" valor={persona.celular || null} mono />
          {persona.telefono && persona.telefono !== persona.celular && (
            <FilaDato label="Teléfono" valor={persona.telefono} mono />
          )}
          <FilaDato
            label="Correo"
            valor={
              persona.correo ? (
                <a
                  href={`mailto:${persona.correo}`}
                  className="text-primary break-all hover:underline"
                >
                  {persona.correo}
                </a>
              ) : null
            }
          />
          <FilaDato label="Dirección" valor={residencia || null} />
        </dl>
      </div>

      {/* 2. Información laboral y académica */}
      <div className="space-y-2 p-5 text-xs">
        <div className="text-muted-foreground flex items-center gap-1.5 text-[11px] font-bold tracking-wide uppercase">
          <HugeiconsIcon icon={Briefcase01Icon} className="text-primary size-3.5" />
          <span>Información laboral</span>
        </div>
        <dl className="divide-border/40 divide-y">
          <FilaDato label="Especialidad" valor={docente.especialidad || null} />
          <FilaDato label="Título" valor={docente.tituloProfesional || null} />
          <FilaDato label="Cargo" valor={docente.cargoVigente || "Docente de aula"} />
          <FilaDato
            label="Contrato"
            valor={
              <span className="capitalize">
                {docente.tipoContrato} · {docente.jornadaHoras} h/sem
              </span>
            }
          />
          <FilaDato
            label="Ingreso"
            valor={formatearFechaCorta(docente.fechaIngreso) ?? docente.fechaIngreso}
            mono
          />
          {docente.fechaCese && (
            <FilaDato
              label="Fecha de cese"
              valor={formatearFechaCorta(docente.fechaCese) ?? docente.fechaCese}
              mono
            />
          )}
          {anioAcademico && <FilaDato label="Año lectivo" valor={anioAcademico.anio} mono />}
          <div className="pt-2">
            <p className="text-muted-foreground mb-1 text-[11px]">Colegios anteriores</p>
            <p className="text-foreground text-xs leading-relaxed whitespace-pre-wrap">
              {docente.colegiosAnteriores || (
                <span className="text-muted-foreground/60">Sin registro</span>
              )}
            </p>
          </div>
          {docente.firmaUrl && (
            <div className="pt-2">
              <p className="text-muted-foreground mb-1.5 text-[11px]">Firma registrada</p>
              <div className="border-border/60 bg-muted/20 flex items-center justify-center rounded-lg border p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={docente.firmaUrl}
                  alt={`Firma de ${persona.nombreCompleto}`}
                  className="max-h-14 object-contain"
                />
              </div>
            </div>
          )}
        </dl>
      </div>

      {/* 3. Accesos y credenciales */}
      <div className="space-y-2 p-5 text-xs">
        <div className="text-muted-foreground flex items-center gap-1.5 text-[11px] font-bold tracking-wide uppercase">
          <HugeiconsIcon icon={Key01Icon} className="text-primary size-3.5" />
          <span>Accesos y kiosko</span>
        </div>
        <dl className="divide-border/40 divide-y">
          <FilaDato
            label="Usuario"
            valor={
              docente.usuario ? (
                <span className="inline-flex items-center gap-1.5">
                  <span className="font-mono">{docente.usuario.nombreUsuario}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold capitalize ${
                      docente.usuario.estado === "activo"
                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {docente.usuario.estado}
                  </span>
                </span>
              ) : (
                <span className="text-muted-foreground font-normal">Sin cuenta</span>
              )
            }
          />
          <FilaDato
            label="Kiosko"
            valor={
              docente.credencial ? (
                <span className="inline-flex items-center gap-1.5">
                  <span className="font-mono">{docente.credencial.codigo}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      docente.credencial.activa
                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "bg-rose-500/10 text-rose-700 dark:text-rose-400"
                    }`}
                  >
                    {docente.credencial.activa ? "Activa" : "Inactiva"}
                  </span>
                </span>
              ) : (
                <span className="text-muted-foreground font-normal">Sin credencial</span>
              )
            }
          />
        </dl>
      </div>
    </aside>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertCircleIcon,
  BookOpen01Icon,
  ChartBarLineIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/modal";
import { StatusBadge } from "@/components/common/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { urlDeArchivo } from "../../api";
import type { EstudianteAula } from "../../types";

export function tieneAlertaEstudiante(est: EstudianteAula): boolean {
  return Boolean(
    est.tieneDiscapacidad ||
    est.detalleDiscapacidad?.trim() ||
    est.alergias?.trim() ||
    est.condicionesMedicas?.trim(),
  );
}

export function inicialesEstudiante(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0] ?? ""}${partes[1][0] ?? ""}`.toUpperCase();
}

export function etiquetaParentesco(parentesco: string): string {
  return parentesco.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

function calcularEdad(fechaIso: string | null): number | null {
  if (!fechaIso) return null;
  const nacimiento = new Date(`${fechaIso.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(nacimiento.getTime())) return null;
  const hoy = new Date();
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const mes = hoy.getMonth() - nacimiento.getMonth();
  if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
    edad -= 1;
  }
  return edad >= 0 ? edad : null;
}

interface Props {
  estudiante: EstudianteAula | null;
  seccionNombre?: string;
  cursos?: { cursoSeccionId: string; cursoNombre: string }[];
  onOpenChange: (abierto: boolean) => void;
}

/** Ficha pedagógica y de contacto rápido del estudiante para el docente de aula. */
export function FichaEstudianteDocenteModal({
  estudiante,
  seccionNombre,
  cursos = [],
  onOpenChange,
}: Props) {
  const edad = estudiante ? calcularEdad(estudiante.fechaNacimiento) : null;
  const conAlerta = estudiante ? tieneAlertaEstudiante(estudiante) : false;

  return (
    <Modal
      open={Boolean(estudiante)}
      onOpenChange={onOpenChange}
      title="Ficha del estudiante"
      description={
        estudiante
          ? `${seccionNombre ? `${seccionNombre} · ` : ""}Código ${estudiante.codigo}`
          : undefined
      }
      icon={UserGroupIcon}
      size="lg"
    >
      {estudiante && (
        <div className="space-y-5">
          {/* Cabecera del estudiante */}
          <div className="bg-muted/40 border-border/70 flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center">
            <Avatar className="size-14 border">
              {estudiante.fotoUrl && (
                <AvatarImage
                  src={urlDeArchivo(estudiante.fotoUrl)}
                  alt={estudiante.nombreCompleto}
                />
              )}
              <AvatarFallback className="bg-primary/10 text-primary text-base font-semibold">
                {inicialesEstudiante(estudiante.nombreCompleto)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-foreground text-base font-semibold">
                  {estudiante.nombreCompleto}
                </h3>
                <StatusBadge tone="success">Matriculado</StatusBadge>
                {seccionNombre && <StatusBadge tone="neutral">{seccionNombre}</StatusBadge>}
              </div>
              <p className="text-muted-foreground text-xs">
                DNI: <span className="text-foreground font-mono">{estudiante.numeroDocumento}</span>
                {edad !== null ? ` · ${edad} años` : ""}
                {estudiante.grupoSanguineo ? ` · Grupo ${estudiante.grupoSanguineo}` : ""}
              </p>
              {(estudiante.correo || estudiante.celular) && (
                <p className="text-muted-foreground text-xs">
                  {[estudiante.correo, estudiante.celular].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
          </div>

          {/* Alertas médicas y necesidades educativas */}
          <section className="space-y-2">
            <h4 className="text-foreground text-xs font-semibold tracking-wide uppercase">
              Atención en aula (salud y necesidades educativas)
            </h4>
            {conAlerta ? (
              <div className="space-y-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-900 dark:text-amber-200">
                <div className="flex items-center gap-1.5 font-semibold">
                  <HugeiconsIcon icon={AlertCircleIcon} size={15} />
                  <span>Información importante a considerar en clase</span>
                </div>
                {estudiante.tieneDiscapacidad && (
                  <p>
                    <strong>Necesidad educativa / discapacidad:</strong>{" "}
                    {estudiante.detalleDiscapacidad?.trim() || "Registrada (consultar con tutoría)"}
                  </p>
                )}
                {estudiante.alergias?.trim() && (
                  <p>
                    <strong>Alergias:</strong> {estudiante.alergias}
                  </p>
                )}
                {estudiante.condicionesMedicas?.trim() && (
                  <p>
                    <strong>Condiciones médicas:</strong> {estudiante.condicionesMedicas}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-muted-foreground bg-muted/30 rounded-xl px-3.5 py-2.5 text-xs">
                No registra alergias, condiciones médicas ni necesidades educativas especiales.
              </p>
            )}
          </section>

          {/* Familia y contactos de emergencia */}
          <section className="space-y-2">
            <h4 className="text-foreground text-xs font-semibold tracking-wide uppercase">
              Apoderados y contacto familiar
            </h4>
            {estudiante.apoderados.length === 0 ? (
              <p className="text-muted-foreground bg-muted/30 rounded-xl px-3.5 py-2.5 text-xs">
                Sin apoderados vinculados en el sistema.
              </p>
            ) : (
              <div className="divide-border/60 border-border/70 divide-y rounded-xl border">
                {estudiante.apoderados.map((ap, idx) => {
                  const numero = ap.celular || ap.telefono;
                  return (
                    <div
                      key={`${ap.nombreCompleto}-${idx}`}
                      className="flex flex-col gap-2 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-foreground text-sm font-medium">
                            {ap.nombreCompleto}
                          </span>
                          {ap.esPrincipal && <StatusBadge tone="info">Principal</StatusBadge>}
                          {ap.contactoEmergencia && (
                            <StatusBadge tone="warning">Emergencia</StatusBadge>
                          )}
                        </div>
                        <p className="text-muted-foreground text-xs">
                          {etiquetaParentesco(ap.parentesco)}
                          {numero ? ` · ${numero}` : " · Sin teléfono registrado"}
                        </p>
                      </div>
                      {numero && (
                        <Button asChild size="sm" variant="outline" className="h-8 rounded-full">
                          <a href={`tel:${numero.replace(/\s+/g, "")}`}>Llamar</a>
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Acciones rápidas del docente */}
          <section className="space-y-2">
            <h4 className="text-foreground text-xs font-semibold tracking-wide uppercase">
              Acciones rápidas del docente
            </h4>
            <div className="flex flex-wrap gap-2">
              {cursos.map((curso) => (
                <Button
                  key={curso.cursoSeccionId}
                  asChild
                  size="sm"
                  variant="outline"
                  className="h-9 gap-1.5 rounded-full text-xs"
                >
                  <Link href={`/admin/aula-virtual/${curso.cursoSeccionId}?tab=libro-notas`}>
                    <HugeiconsIcon icon={ChartBarLineIcon} size={14} />
                    Notas · {curso.cursoNombre}
                  </Link>
                </Button>
              ))}
              {cursos[0] && (
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="h-9 gap-1.5 rounded-full text-xs"
                >
                  <Link href={`/admin/aula-virtual/${cursos[0].cursoSeccionId}`}>
                    <HugeiconsIcon icon={BookOpen01Icon} size={14} />
                    Ir al aula
                  </Link>
                </Button>
              )}
              <Button
                asChild
                size="sm"
                variant="outline"
                className="h-9 gap-1.5 rounded-full text-xs"
              >
                <Link href="/admin/asistencia-seccion">Asistencia de la sección</Link>
              </Button>
            </div>
          </section>
        </div>
      )}
    </Modal>
  );
}

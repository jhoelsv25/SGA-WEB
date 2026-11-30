"use client";

import * as React from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { HugeiconsIcon } from "@hugeicons/react";
import { AlertCircleIcon, ChartBarLineIcon, EyeIcon } from "@hugeicons/core-free-icons";
import { DataTableColumnHeader } from "@/components/common/data-table";
import { StatusBadge } from "@/components/common/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { urlDeArchivo } from "../../../api";
import type { EstudianteAula } from "../../../types";
import {
  etiquetaParentesco,
  inicialesEstudiante,
  tieneAlertaEstudiante,
} from "../../modals/ficha-estudiante-docente-modal";

export interface FilaEstudianteDocente extends EstudianteAula {
  seccionId: string;
  seccionNombre: string;
  cursos: { cursoSeccionId: string; cursoNombre: string }[];
}

export interface OpcionesColumnasEstudiantes<T extends EstudianteAula> {
  mostrarSeccion?: boolean;
  mostrarEstado?: boolean;
  mostrarAccesoNotas?: boolean;
  onVerFicha: (estudiante: T) => void;
  obtenerSeccionNombre?: (estudiante: T) => string;
  obtenerPrimerCurso?: (estudiante: T) => { cursoSeccionId: string; cursoNombre: string } | null;
}

/**
 * Columnas compartidas para el listado paginado de estudiantes del docente
 * (usadas tanto en Mis estudiantes como en la pestaña Estudiantes del aula).
 */
export function crearColumnasEstudiantes<T extends EstudianteAula>({
  mostrarSeccion = false,
  mostrarEstado = false,
  mostrarAccesoNotas = false,
  onVerFicha,
  obtenerSeccionNombre,
  obtenerPrimerCurso,
}: OpcionesColumnasEstudiantes<T>): ColumnDef<T>[] {
  const cols: ColumnDef<T>[] = [
    {
      accessorKey: "nombreCompleto",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Estudiante" />,
      cell: ({ row }) => {
        const est = row.original;
        const alerta = tieneAlertaEstudiante(est);
        return (
          <div className="flex items-center gap-3">
            <Avatar className="size-9 shrink-0 border">
              {est.fotoUrl && (
                <AvatarImage src={urlDeArchivo(est.fotoUrl)} alt={est.nombreCompleto} />
              )}
              <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                {inicialesEstudiante(est.nombreCompleto)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onVerFicha(est)}
                  className="text-foreground hover:text-primary cursor-pointer truncate text-left font-medium transition-colors"
                >
                  {est.nombreCompleto}
                </button>
                {alerta && (
                  <span
                    title="Tiene alergias, condición médica o necesidad educativa registrada"
                    className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300"
                  >
                    <HugeiconsIcon icon={AlertCircleIcon} size={11} />
                    Alerta aula
                  </span>
                )}
              </div>
              {(est.correo || est.celular) && (
                <p className="text-muted-foreground truncate text-xs">
                  {[est.correo, est.celular].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
          </div>
        );
      },
    },
  ];

  if (mostrarSeccion && obtenerSeccionNombre) {
    cols.push({
      id: "seccionNombre",
      accessorFn: (row) => obtenerSeccionNombre(row),
      header: ({ column }) => <DataTableColumnHeader column={column} title="Sección" />,
      cell: ({ row }) => (
        <StatusBadge tone="neutral">{obtenerSeccionNombre(row.original)}</StatusBadge>
      ),
    });
  }

  cols.push(
    {
      accessorKey: "codigo",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Código / DNI" />,
      cell: ({ row }) => (
        <div>
          <p className="text-foreground font-mono text-xs font-medium">{row.original.codigo}</p>
          <p className="text-muted-foreground font-mono text-xs">
            DNI: {row.original.numeroDocumento}
          </p>
        </div>
      ),
    },
    {
      id: "apoderado",
      accessorFn: (row) => row.apoderadoPrincipal?.nombreCompleto ?? "",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Apoderado principal" />,
      cell: ({ row }) => {
        const ap = row.original.apoderadoPrincipal;
        if (!ap) {
          return <span className="text-muted-foreground text-xs">Sin registrar</span>;
        }
        const contacto = ap.celular || ap.telefono;
        return (
          <div className="space-y-0.5">
            <p className="text-foreground text-xs font-medium sm:text-sm">{ap.nombreCompleto}</p>
            <p className="text-muted-foreground text-xs">
              {etiquetaParentesco(ap.parentesco)}
              {contacto ? ` · ${contacto}` : ""}
            </p>
          </div>
        );
      },
    },
  );

  if (mostrarEstado) {
    cols.push({
      id: "estado",
      header: () => <span>Estado</span>,
      cell: () => <StatusBadge tone="success">Matriculado</StatusBadge>,
    });
  }

  cols.push({
    id: "acciones",
    header: () => <span className="sr-only">Acciones</span>,
    cell: ({ row }) => {
      const est = row.original;
      const primerCurso = mostrarAccesoNotas ? (obtenerPrimerCurso?.(est) ?? null) : null;
      return (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-8 gap-1.5 rounded-full px-3 text-xs"
            onClick={() => onVerFicha(est)}
          >
            <HugeiconsIcon icon={EyeIcon} size={14} />
            Ficha
          </Button>
          {primerCurso && (
            <Button
              asChild
              size="sm"
              variant="ghost"
              className="h-8 gap-1.5 rounded-full px-2.5 text-xs"
              title={`Ver libro de calificaciones de ${primerCurso.cursoNombre}`}
            >
              <Link href={`/admin/aula-virtual/${primerCurso.cursoSeccionId}?tab=libro-notas`}>
                <HugeiconsIcon icon={ChartBarLineIcon} size={14} />
                <span className="hidden sm:inline">Notas</span>
              </Link>
            </Button>
          )}
        </div>
      );
    },
  });

  return cols;
}

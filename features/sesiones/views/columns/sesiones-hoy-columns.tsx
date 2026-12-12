"use client";

import * as React from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Clock01Icon,
  PencilEdit02Icon,
  SignatureIcon,
  UserRemove01Icon,
  UserSwitchIcon,
} from "@hugeicons/core-free-icons";
import { DataTableColumnHeader } from "@/components/common/data-table/data-table-column-header";
import { StatusBadge } from "@/components/common/status-badge";
import { TableRowActions, type RowActionCustomItem } from "@/components/common/row-actions";
import { EstadoSesionBadge, HorasFirmadas } from "../../components/estado-sesion";
import type { SesionPanel } from "../../types";

export interface SesionesHoyColumnsOptions {
  puedeGestionar: boolean;
  puedeGestionarAusencias: boolean;
  onReemplazo: (sesion: SesionPanel) => void;
  onRegistrarAusencia: (sesion: SesionPanel) => void;
  onHorasReales: (sesion: SesionPanel) => void;
  puedeFirmarContingencia: boolean;
  onContingencia: (sesion: SesionPanel) => void;
  puedeCorregirTema: boolean;
  onCorregirTema: (sesion: SesionPanel) => void;
}

export function getSesionesHoyColumns(
  opciones: SesionesHoyColumnsOptions,
): ColumnDef<SesionPanel>[] {
  return [
    {
      id: "bloque",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Bloque" />,
      cell: ({ row }) => {
        const s = row.original;
        return (
          <div className="font-mono text-xs">
            <span
              className={s.alerta ? "text-destructive font-bold" : "text-foreground font-semibold"}
            >
              {s.horaInicio}–{s.horaFin}
            </span>
          </div>
        );
      },
    },
    {
      id: "seccionCurso",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Sección y curso" />,
      cell: ({ row }) => {
        const s = row.original;
        return (
          <div>
            <p className="text-foreground text-xs font-medium sm:text-sm">{s.seccionNombre}</p>
            <p className="text-muted-foreground text-xs">{s.cursoNombre}</p>
          </div>
        );
      },
    },
    {
      id: "docente",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Docente" />,
      cell: ({ row }) => {
        const s = row.original;
        return (
          <div>
            <p className="text-foreground text-xs font-medium sm:text-sm">{s.docenteNombre}</p>
            {s.docenteTitularNombre && (
              <p className="text-muted-foreground text-xs">Reemplaza a {s.docenteTitularNombre}</p>
            )}
          </div>
        );
      },
    },
    {
      id: "tema",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Tema" />,
      cell: ({ row }) => {
        const s = row.original;
        return (
          <span className="text-foreground line-clamp-2 max-w-56 text-xs sm:text-sm">
            {s.tema ?? "—"}
          </span>
        );
      },
    },
    {
      id: "planificacion",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Planificación" />,
      cell: ({ row }) => {
        const p = row.original.planificacion;
        if (!p) {
          return (
            <StatusBadge tone="neutral" size="sm">
              Sin planificación
            </StatusBadge>
          );
        }
        return (
          <Link
            href={`/admin/sesiones-hoy/planificacion/${p.id}`}
            className="text-primary text-xs font-medium underline-offset-2 hover:underline"
          >
            Ver sesión planificada
          </Link>
        );
      },
    },
    {
      id: "firmas",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Firmas" />,
      cell: ({ row }) => <HorasFirmadas sesion={row.original} />,
    },
    {
      id: "estado",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Estado" />,
      cell: ({ row }) => {
        const s = row.original;
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            <EstadoSesionBadge sesion={s} />
            {s.alerta && (
              <StatusBadge tone="danger" size="sm">
                Sin firma
              </StatusBadge>
            )}
            {s.alertaSalida && (
              <span role="alert" className="text-warning-text basis-full text-xs font-medium">
                {s.alertaSalida}
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: "acciones",
      header: () => <span className="sr-only">Acciones</span>,
      cell: ({ row }) => <AccionesSesionHoy sesion={row.original} opciones={opciones} />,
    },
  ];
}

/** Menú de acciones de una sesión del día; lo usan la tabla y las tarjetas. */
export function AccionesSesionHoy({
  sesion: s,
  opciones,
}: {
  sesion: SesionPanel;
  opciones: SesionesHoyColumnsOptions;
}) {
  const {
    puedeGestionar,
    puedeGestionarAusencias,
    onReemplazo,
    onRegistrarAusencia,
    onHorasReales,
    puedeFirmarContingencia,
    onContingencia,
    puedeCorregirTema,
    onCorregirTema,
  } = opciones;
  const sinIngreso = !s.horaIngreso;
  const items: RowActionCustomItem[] = [
    ...(puedeFirmarContingencia && ["pendiente", "en_curso"].includes(s.estado)
      ? [
          {
            label: sinIngreso ? "Firmar ingreso" : "Firmar salida",
            icon: SignatureIcon,
            onClick: () => onContingencia(s),
          },
        ]
      : []),
    ...(puedeCorregirTema
      ? [
          {
            label: "Corregir tema",
            icon: PencilEdit02Icon,
            onClick: () => onCorregirTema(s),
          },
        ]
      : []),
    // RF-012: se registra con la firma hecha o en el horario de clase; la API valida el tramo
    ...(puedeGestionarAusencias
      ? [
          {
            label: "Registrar ausencia",
            icon: UserRemove01Icon,
            variant: "destructive" as const,
            onClick: () => onRegistrarAusencia(s),
          },
        ]
      : []),
    ...(puedeGestionar
      ? [{ label: "Horas en aula", icon: Clock01Icon, onClick: () => onHorasReales(s) }]
      : []),
    ...(puedeGestionar && sinIngreso
      ? [{ label: "Reemplazo", icon: UserSwitchIcon, onClick: () => onReemplazo(s) }]
      : []),
  ];
  if (items.length === 0) return null;

  return (
    <div className="flex justify-end">
      <TableRowActions
        header={{ title: s.seccionNombre, subtitle: s.cursoNombre }}
        items={items}
        triggerAriaLabel={`Acciones de ${s.cursoNombre}, ${s.seccionNombre}, ${s.horaInicio}`}
      />
    </div>
  );
}

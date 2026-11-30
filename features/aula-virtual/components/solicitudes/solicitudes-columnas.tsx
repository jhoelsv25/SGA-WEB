"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/common/data-table";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/formatters/date";
import { SOLICITUD_CONFIG } from "../../consts";
import type { SolicitudCambio } from "../../types";

export function crearColumnasSolicitudes(
  onResolver: (solicitud: SolicitudCambio, accion: "aprobar" | "rechazar") => void,
): ColumnDef<SolicitudCambio>[] {
  return [
    {
      accessorKey: "materialTitulo",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Material" />,
      cell: ({ row }) => (
        <span className="text-foreground text-xs font-semibold">{row.original.materialTitulo}</span>
      ),
    },
    {
      id: "curso",
      accessorFn: (row) => `${row.cursoNombre} · ${row.seccionNombre}`,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Curso" />,
      cell: ({ row }) => (
        <span className="text-muted-foreground text-xs font-medium">
          {row.original.cursoNombre} · {row.original.seccionNombre}
        </span>
      ),
    },
    {
      accessorKey: "docenteNombre",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Docente solicitante" />,
      cell: ({ row }) => (
        <span className="text-foreground text-xs">{row.original.docenteNombre}</span>
      ),
    },
    {
      accessorKey: "fechaAnterior",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Fecha anterior" />,
      cell: ({ row }) => (
        <span className="text-muted-foreground text-xs line-through">
          {formatDate(row.original.fechaAnterior)}
        </span>
      ),
    },
    {
      accessorKey: "fechaSolicitada",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Nueva fecha" />,
      cell: ({ row }) => (
        <span className="text-primary text-xs font-bold">
          {formatDate(row.original.fechaSolicitada)}
        </span>
      ),
    },
    {
      accessorKey: "motivo",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Motivo justificado" />,
      cell: ({ row }) => (
        <span className="text-muted-foreground block max-w-60 truncate text-xs">
          {row.original.motivo}
        </span>
      ),
    },
    {
      accessorKey: "estado",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Estado" />,
      cell: ({ row }) => {
        const config = SOLICITUD_CONFIG[row.original.estado];
        return (
          <StatusBadge tone={config.tone} className="text-xs">
            {config.label}
          </StatusBadge>
        );
      },
    },
    {
      id: "acciones",
      header: () => <div className="text-right">Acciones</div>,
      cell: ({ row }) => {
        const sol = row.original;
        if (!sol.puedeResolver) return null;

        return (
          <div className="flex justify-end gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="hover:bg-destructive/10 text-destructive h-7.5 rounded-xl px-2.5 text-xs font-medium"
              onClick={() => onResolver(sol, "rechazar")}
            >
              Rechazar
            </Button>
            <Button
              type="button"
              size="sm"
              className="h-7.5 rounded-xl px-2.5 text-xs font-semibold shadow-xs"
              onClick={() => onResolver(sol, "aprobar")}
            >
              Aprobar
            </Button>
          </div>
        );
      },
    },
  ];
}

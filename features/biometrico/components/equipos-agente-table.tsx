"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Cancel01Icon, CheckmarkCircle02Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { DataTable } from "@/components/common/data-table";
import { DataTableColumnHeader } from "@/components/common/data-table/data-table-column-header";
import { TableRowActions } from "@/components/common/row-actions";
import { StatusBadge } from "@/components/common/status-badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ESTADO_EQUIPO_ACCESO, ESTADO_EQUIPO_ACCESO_META } from "@/features/equipos-acceso/consts";
import type { EquipoAcceso } from "@/features/equipos-acceso/types";
import { formatDateTime } from "@/lib/formatters";
import { ACCION_EQUIPO_AGENTE_TEXTOS } from "../consts";
import { useEquiposAgente, useResolverEquipoAgente } from "../hooks";
import type { AccionEquipoAgente } from "../types";

interface Pendiente {
  equipo: EquipoAcceso;
  accion: AccionEquipoAgente;
}

function Acciones({
  equipo,
  onResolver,
}: {
  equipo: EquipoAcceso;
  onResolver: (equipo: EquipoAcceso, accion: AccionEquipoAgente) => void;
}) {
  const { PENDIENTE, AUTORIZADO, RECHAZADO, REVOCADO } = ESTADO_EQUIPO_ACCESO;
  const items = [];
  if (equipo.estado === PENDIENTE || equipo.estado === RECHAZADO || equipo.estado === REVOCADO) {
    items.push({
      label: "Aprobar",
      icon: CheckmarkCircle02Icon,
      onClick: () => onResolver(equipo, "aprobar"),
    });
  }
  if (equipo.estado === PENDIENTE) {
    items.push({
      label: "Rechazar",
      icon: Cancel01Icon,
      variant: "destructive" as const,
      onClick: () => onResolver(equipo, "rechazar"),
    });
  }
  if (equipo.estado === AUTORIZADO) {
    items.push({
      label: "Revocar",
      icon: Delete02Icon,
      variant: "destructive" as const,
      onClick: () => onResolver(equipo, "revocar"),
    });
  }
  return (
    <TableRowActions
      header={{ title: equipo.nombre, subtitle: `Cuenta: ${equipo.nombreUsuario}` }}
      items={items}
    />
  );
}

/** Equipos del programa del reloj: aprobar (con vigencia opcional), rechazar y revocar. */
export function EquiposAgenteTable() {
  const { data: equipos = [], isLoading, isError, error, refetch } = useEquiposAgente();
  const resolver = useResolverEquipoAgente();
  const [pendiente, setPendiente] = React.useState<Pendiente | null>(null);
  const [motivo, setMotivo] = React.useState("");
  const [vigencia, setVigencia] = React.useState("");

  const abrir = React.useCallback((equipo: EquipoAcceso, accion: AccionEquipoAgente) => {
    setMotivo("");
    setVigencia("");
    setPendiente({ equipo, accion });
  }, []);

  const confirmar = () => {
    if (!pendiente) return;
    resolver.mutate(
      {
        id: pendiente.equipo.id,
        accion: pendiente.accion,
        motivo,
        vigenteHasta: vigencia ? new Date(vigencia).toISOString() : undefined,
      },
      { onSuccess: () => setPendiente(null) },
    );
  };

  const columns = React.useMemo<ColumnDef<EquipoAcceso>[]>(
    () => [
      {
        accessorKey: "nombre",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Equipo" />,
        cell: ({ row }) => (
          <div>
            <div className="text-foreground text-sm font-semibold">{row.original.nombre}</div>
            <div className="text-muted-foreground text-xs">
              Cuenta {row.original.nombreUsuario}
              {row.original.ip ? ` • ${row.original.ip}` : ""}
            </div>
          </div>
        ),
      },
      {
        id: "plataforma",
        header: "Plataforma",
        cell: () => <span className="text-xs">Programa del reloj</span>,
      },
      {
        accessorKey: "estado",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Estado" />,
        cell: ({ row }) => {
          const meta = ESTADO_EQUIPO_ACCESO_META[row.original.estado];
          return (
            <StatusBadge tone={meta?.tone ?? "neutral"} dot size="sm">
              {meta?.label ?? "Desconocido"}
            </StatusBadge>
          );
        },
      },
      {
        accessorKey: "ultimoAcceso",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Último acceso" />,
        cell: ({ row }) => (
          <span className="text-muted-foreground text-xs">
            {formatDateTime(row.original.ultimoAcceso)}
          </span>
        ),
      },
      {
        accessorKey: "vigenteHasta",
        header: "Vigencia",
        cell: ({ row }) => (
          <span className="text-muted-foreground text-xs">
            {row.original.estado === ESTADO_EQUIPO_ACCESO.AUTORIZADO
              ? row.original.vigenteHasta
                ? `Hasta ${formatDateTime(row.original.vigenteHasta)}`
                : "Sin vencimiento"
              : "-"}
          </span>
        ),
      },
      {
        id: "actions",
        cell: ({ row }) => <Acciones equipo={row.original} onResolver={abrir} />,
      },
    ],
    [abrir],
  );

  const textos = pendiente ? ACCION_EQUIPO_AGENTE_TEXTOS[pendiente.accion] : null;

  return (
    <>
      <DataTable
        columns={columns}
        data={equipos}
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => refetch()}
        caption="Equipos desde los que el programa del reloj pide aprobación"
        searchKey="nombre"
        searchPlaceholder="Buscar por equipo..."
        emptyState={{
          title: "Aún no hay solicitudes",
          description:
            "Cuando el programa del reloj se conecte desde un equipo nuevo, aparecerá aquí como pendiente.",
        }}
        mobileCard={(equipo: EquipoAcceso) => {
          const meta = ESTADO_EQUIPO_ACCESO_META[equipo.estado];
          return (
            <div className="border-border/70 bg-card space-y-2 rounded-xl border p-4 shadow-2xs">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-foreground truncate text-sm font-semibold">{equipo.nombre}</p>
                  <p className="text-muted-foreground text-xs">
                    Último acceso: {formatDateTime(equipo.ultimoAcceso)}
                  </p>
                </div>
                <Acciones equipo={equipo} onResolver={abrir} />
              </div>
              <StatusBadge tone={meta?.tone ?? "neutral"} dot size="sm">
                {meta?.label ?? "Desconocido"}
              </StatusBadge>
            </div>
          );
        }}
      />

      <ConfirmDialog
        open={pendiente !== null}
        onOpenChange={(abierto) => {
          if (!abierto) setPendiente(null);
        }}
        title={textos ? `${textos.titulo}: ${pendiente?.equipo.nombre}` : undefined}
        description={textos?.descripcion}
        confirmText={textos?.confirmar}
        variant={pendiente?.accion === "aprobar" ? "info" : "danger"}
        isLoading={resolver.isPending}
        onConfirm={confirmar}
      >
        {pendiente?.accion === "aprobar" ? (
          <label className="block space-y-1 text-xs">
            <span className="text-muted-foreground">Vigente hasta (opcional)</span>
            <Input
              type="datetime-local"
              value={vigencia}
              onChange={(e) => setVigencia(e.target.value)}
              aria-label="Vigente hasta"
            />
          </label>
        ) : (
          <Textarea
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            maxLength={255}
            placeholder="Motivo (opcional)"
            aria-label="Motivo"
          />
        )}
      </ConfirmDialog>
    </>
  );
}

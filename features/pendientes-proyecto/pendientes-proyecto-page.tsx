"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { PlusSignIcon, Task01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { DataTable } from "@/components/common/data-table";
import { PageHeader } from "@/components/common/page-header";
import { SelectOption } from "@/components/common/select";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { PendienteModal } from "./components/pendiente-modal";
import { usePendientesQuery } from "./hooks";
import { ESTADOS_PENDIENTE, estadoDe, type PendienteProyecto } from "./types";

const TODOS = "todos";
const ABIERTOS = "abiertos";

function Estado({ valor }: { valor: PendienteProyecto["estado"] }) {
  const { label, tone } = estadoDe(valor);
  return (
    <StatusBadge tone={tone} dot>
      {label}
    </StatusBadge>
  );
}

export function PendientesProyectoPage() {
  const { data = [], isLoading, isError, error, refetch } = usePendientesQuery();
  const [estado, setEstado] = React.useState<string>(ABIERTOS);
  const [responsable, setResponsable] = React.useState<string>(TODOS);
  /** undefined: cerrado; null: nuevo. */
  const [enEdicion, setEnEdicion] = React.useState<PendienteProyecto | null | undefined>();

  const responsables = React.useMemo(
    () => [...new Set(data.map((p) => p.responsable))].sort((a, b) => a.localeCompare(b, "es")),
    [data],
  );
  const filas = data.filter(
    (p) =>
      (responsable === TODOS || p.responsable === responsable) &&
      (estado === TODOS ||
        (estado === ABIERTOS ? ["pendiente", "en_curso"].includes(p.estado) : p.estado === estado)),
  );

  const columns = React.useMemo<ColumnDef<PendienteProyecto>[]>(
    () => [
      {
        accessorKey: "codigo",
        header: "Código",
        cell: ({ row }) => <span className="font-mono text-xs">{row.original.codigo ?? "—"}</span>,
      },
      {
        accessorKey: "titulo",
        header: "Qué falta",
        cell: ({ row }) => (
          <div className="max-w-xl space-y-0.5 whitespace-normal">
            <button
              type="button"
              onClick={() => setEnEdicion(row.original)}
              className="text-foreground hover:text-primary cursor-pointer text-left font-semibold hover:underline"
            >
              {row.original.titulo}
            </button>
            {row.original.detalle && (
              <p className="text-muted-foreground text-xs">{row.original.detalle}</p>
            )}
            {row.original.respuesta && (
              <p className="text-xs">Respuesta: {row.original.respuesta}</p>
            )}
          </div>
        ),
      },
      { accessorKey: "responsable", header: "De quién depende" },
      {
        accessorKey: "estado",
        header: "Estado",
        cell: ({ row }) => <Estado valor={row.original.estado} />,
      },
    ],
    [],
  );

  return (
    <div className="animate-in fade-in-50 space-y-6 duration-300">
      <PageHeader
        title="Pendientes del proyecto"
        description="Lista temporal de lo que falta decidir o probar y de quién depende."
        icon={Task01Icon}
        breadcrumbs={[
          { label: "Inicio", href: "/admin/dashboard" },
          { label: "Pendientes del proyecto" },
        ]}
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <SelectOption
          className="sm:w-56"
          options={[
            { value: ABIERTOS, label: "Por resolver" },
            { value: TODOS, label: "Todos los estados" },
            ...ESTADOS_PENDIENTE.map(({ value, label }) => ({ value: value as string, label })),
          ]}
          value={estado}
          onSelect={setEstado}
        />
        <SelectOption
          className="sm:w-72"
          options={[
            { value: TODOS, label: "Todos los responsables" },
            ...responsables.map((r) => ({ value: r, label: r })),
          ]}
          value={responsable}
          onSelect={setResponsable}
        />
      </div>

      <DataTable
        columns={columns}
        data={filas}
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => void refetch()}
        searchKey="titulo"
        searchPlaceholder="Buscar pendiente..."
        caption="Pendientes del proyecto"
        mobileCard={(p) => (
          <button
            type="button"
            onClick={() => setEnEdicion(p)}
            className="border-border/60 bg-card flex w-full flex-col gap-2 rounded-xl border p-4 text-left"
          >
            <span className="text-sm font-semibold">{p.titulo}</span>
            <span className="text-muted-foreground text-xs">{p.responsable}</span>
            <Estado valor={p.estado} />
          </button>
        )}
        toolbarActions={
          <Button onClick={() => setEnEdicion(null)} className="gap-2">
            <HugeiconsIcon icon={PlusSignIcon} className="h-4 w-4" />
            Nuevo pendiente
          </Button>
        }
      />

      {enEdicion !== undefined && (
        <PendienteModal pendiente={enEdicion} onCerrar={() => setEnEdicion(undefined)} />
      )}
    </div>
  );
}

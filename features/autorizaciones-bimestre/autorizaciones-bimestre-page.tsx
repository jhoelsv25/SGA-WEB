"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { SquareLock02Icon } from "@hugeicons/core-free-icons";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { DataTable } from "@/components/common/data-table";
import { PageHeader } from "@/components/common/page-header";
import { Spinner } from "@/components/common/spinner";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/auth";
import { formatDate, formatDateTime } from "@/lib/formatters/date";
import type { AutorizacionBimestre, BimestreCerrado } from "./api";
import { AutorizarModal } from "./autorizar-modal";
import { useAutorizacionesBimestre, useRevocarAutorizacion } from "./hooks";

function Estado({ a }: { a: AutorizacionBimestre }) {
  if (a.vigente) {
    return (
      <StatusBadge tone="success" dot>
        Vigente
      </StatusBadge>
    );
  }
  return (
    <StatusBadge tone="neutral" dot>
      {a.revocadaEn ? "Retirada" : "Vencida"}
    </StatusBadge>
  );
}

const columnas: ColumnDef<AutorizacionBimestre>[] = [
  {
    accessorKey: "bimestre",
    header: "Bimestre",
    cell: ({ row }) => `${row.original.bimestre} ${row.original.anio}`,
  },
  {
    accessorKey: "motivo",
    header: "Motivo",
    cell: ({ row }) => <p className="max-w-md whitespace-normal">{row.original.motivo}</p>,
  },
  {
    accessorKey: "otorgadaPor",
    header: "Autorizó",
    cell: ({ row }) => (
      <div>
        <p>{row.original.otorgadaPor}</p>
        <p className="text-muted-foreground text-xs">{formatDateTime(row.original.otorgadaEn)}</p>
      </div>
    ),
  },
  {
    accessorKey: "vigenteHasta",
    header: "Hasta",
    cell: ({ row }) => formatDate(row.original.vigenteHasta),
  },
  { id: "estado", header: "Estado", cell: ({ row }) => <Estado a={row.original} /> },
];

export function AutorizacionesBimestrePage() {
  const { data, isLoading, isError, error, refetch } = useAutorizacionesBimestre();
  const { data: sesion } = useSession();
  // La API aplica la misma regla: aquí solo se ocultan los botones
  const esDirector = sesion?.user.activeRoleName === "Director";
  const [porAutorizar, setPorAutorizar] = React.useState<BimestreCerrado | null>(null);
  const [porRetirar, setPorRetirar] = React.useState<AutorizacionBimestre | null>(null);
  const revocar = useRevocarAutorizacion(() => setPorRetirar(null));

  return (
    <div className="animate-in fade-in-50 space-y-6 duration-300">
      <PageHeader
        title="Bimestres cerrados"
        description="Con el bimestre cerrado no se modifican sus datos, salvo las libretas o con autorización del Director."
        icon={SquareLock02Icon}
        breadcrumbs={[
          { label: "Inicio", href: "/admin/dashboard" },
          { label: "Bimestres cerrados" },
        ]}
      />

      {!esDirector && (
        <p className="text-muted-foreground text-sm">Solo el Director autoriza o retira.</p>
      )}

      {isLoading && <Spinner className="mx-auto size-6" />}
      {data && data.bimestres.length === 0 && (
        <p className="border-border/60 bg-card rounded-xl border p-4 text-sm">
          No hay bimestres cerrados.
        </p>
      )}
      <ul className="grid gap-3 md:grid-cols-2">
        {data?.bimestres.map((b) => (
          <li
            key={b.periodoId}
            className="border-border/60 bg-card flex flex-col gap-3 rounded-xl border p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold">
                {b.nombre} {b.anio}
              </h2>
              <StatusBadge tone={b.autorizacion ? "warning" : "neutral"} dot>
                {b.autorizacion ? "Abierto con autorización" : "Cerrado"}
              </StatusBadge>
            </div>
            <p className="text-muted-foreground text-xs">
              Del {formatDate(b.fechaInicio)} al {formatDate(b.fechaFin)}
            </p>
            {b.autorizacion && (
              <p className="text-xs">
                Hasta el {formatDate(b.autorizacion.vigenteHasta)}: {b.autorizacion.motivo}
              </p>
            )}
            {esDirector && (
              <div className="flex justify-end">
                {b.autorizacion ? (
                  <Button variant="outline" onClick={() => setPorRetirar(b.autorizacion)}>
                    Retirar autorización
                  </Button>
                ) : (
                  <Button onClick={() => setPorAutorizar(b)}>Autorizar cambios</Button>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>

      <DataTable
        columns={columnas}
        data={data?.historial ?? []}
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => void refetch()}
        searchKey="motivo"
        searchPlaceholder="Buscar por motivo..."
        caption="Historial de autorizaciones"
        mobileCard={(a) => (
          <div className="border-border/60 bg-card flex flex-col gap-2 rounded-xl border p-4">
            <span className="text-sm font-semibold">
              {a.bimestre} {a.anio}
            </span>
            <span className="text-muted-foreground text-xs">
              {a.motivo} · hasta el {formatDate(a.vigenteHasta)}
            </span>
            <Estado a={a} />
          </div>
        )}
      />

      {porAutorizar && (
        <AutorizarModal bimestre={porAutorizar} onCerrar={() => setPorAutorizar(null)} />
      )}
      <ConfirmDialog
        open={Boolean(porRetirar)}
        onOpenChange={(abierto) => !abierto && setPorRetirar(null)}
        title="Retirar la autorización"
        description="El bimestre vuelve a quedar cerrado de inmediato."
        confirmText="Retirar"
        variant="warning"
        isLoading={revocar.isPending}
        onConfirm={() => {
          if (porRetirar) revocar.mutate(porRetirar.id);
        }}
      />
    </div>
  );
}

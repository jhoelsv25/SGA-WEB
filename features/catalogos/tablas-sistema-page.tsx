"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { ListViewIcon, PencilEdit02Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AccesoNoPermitido } from "@/components/common/acceso-no-permitido";
import { useConfirmarBaja } from "@/components/common/confirm-dialog";
import { DataTable } from "@/components/common/data-table";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge, type StatusBadgeTone } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { esSinPermiso } from "@/lib/sin-permiso";
import { ValorModal } from "./components/valor-modal";
import { useGuardarValorMutation, useTablaSistemaQuery } from "./hooks";
import type { ValorCatalogo } from "./types";

function estadoDe(valor: ValorCatalogo): { label: string; tone: StatusBadgeTone } {
  if (!valor.activo) return { label: "De baja", tone: "neutral" };
  if (!valor.disponible) return { label: "Fuera de vigencia", tone: "warning" };
  return { label: "Activo", tone: "success" };
}

function Estado({ valor }: { valor: ValorCatalogo }) {
  const { label, tone } = estadoDe(valor);
  return (
    <StatusBadge tone={tone} dot>
      {label}
    </StatusBadge>
  );
}

/** «2027-03-01» → «01/03/2027», sin cambiar de día por la zona horaria. */
const fecha = (iso: string) => iso.split("-").reverse().join("/");

function vigencia({ vigenteDesde, vigenteHasta }: ValorCatalogo): string {
  if (vigenteDesde && vigenteHasta) {
    return `${fecha(vigenteDesde)} al ${fecha(vigenteHasta)}`;
  }
  if (vigenteDesde) return `Desde ${fecha(vigenteDesde)}`;
  if (vigenteHasta) return `Hasta ${fecha(vigenteHasta)}`;
  return "Sin límite";
}

export function TablasSistemaPage({ slug }: { slug: string }) {
  const { data: tabla, isLoading, isError, error, refetch } = useTablaSistemaQuery(slug);
  const cambiar = useGuardarValorMutation(slug);
  /** undefined: cerrado; null: nuevo. */
  const [enEdicion, setEnEdicion] = React.useState<ValorCatalogo | null | undefined>();
  const puedeEditar = tabla?.puedeEditar ?? false;
  const conSuspension = tabla?.conSuspension ?? false;
  const { mutate, isPending } = cambiar;
  const { pedirBaja, dialogoBaja } = useConfirmarBaja();

  const alternar = React.useCallback(
    (valor: ValorCatalogo) => {
      const aplicar = () => mutate({ id: valor.id, input: { activo: !valor.activo } });
      if (!valor.activo) return aplicar();
      pedirBaja({
        titulo: `¿Dar de baja «${valor.nombre}»?`,
        detalle:
          "Dejará de ofrecerse en los formularios. Los registros anteriores lo conservan y puede activarlo después.",
        confirmar: aplicar,
      });
    },
    [mutate, pedirBaja],
  );

  const acciones = React.useCallback(
    (valor: ValorCatalogo) => (
      <div className="flex justify-end gap-2">
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5"
          onClick={() => setEnEdicion(valor)}
          aria-label={`Editar ${valor.nombre}`}
        >
          <HugeiconsIcon icon={PencilEdit02Icon} className="size-3.5" />
          Editar
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() => alternar(valor)}
          aria-label={`${valor.activo ? "Dar de baja" : "Activar"} ${valor.nombre}`}
        >
          {valor.activo ? "Dar de baja" : "Activar"}
        </Button>
      </div>
    ),
    [alternar, isPending],
  );

  const columns = React.useMemo<ColumnDef<ValorCatalogo>[]>(
    () => [
      { accessorKey: "orden", header: "Orden" },
      {
        accessorKey: "nombre",
        header: "Nombre",
        cell: ({ row }) => (
          <span className="block max-w-xl font-semibold whitespace-normal">
            {row.original.nombre}
          </span>
        ),
      },
      ...(conSuspension
        ? [
            {
              id: "suspende",
              header: "Suspende clases",
              cell: ({ row }) => (row.original.suspendeClases ? "Sí" : "No"),
            } satisfies ColumnDef<ValorCatalogo>,
          ]
        : []),
      { id: "vigencia", header: "Vigencia", cell: ({ row }) => vigencia(row.original) },
      { id: "estado", header: "Estado", cell: ({ row }) => <Estado valor={row.original} /> },
      ...(puedeEditar
        ? [
            {
              id: "acciones",
              header: "",
              cell: ({ row }) => acciones(row.original),
            } satisfies ColumnDef<ValorCatalogo>,
          ]
        : []),
    ],
    [conSuspension, puedeEditar, acciones],
  );

  if (esSinPermiso(error)) return <AccesoNoPermitido />;

  const nombre = tabla?.nombre ?? "Tablas del sistema";

  return (
    <div className="animate-in fade-in-50 space-y-6 duration-300">
      <PageHeader
        title={nombre}
        description={tabla?.nota ?? "Valores que se ofrecen en los formularios."}
        icon={ListViewIcon}
        breadcrumbs={[
          { label: "Inicio", href: "/admin/dashboard" },
          { label: "Tablas del sistema", href: "/admin/tablas" },
          { label: nombre },
        ]}
      />

      <DataTable
        columns={columns}
        data={tabla?.valores ?? []}
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => void refetch()}
        searchKey="nombre"
        searchPlaceholder="Buscar por nombre..."
        caption={nombre}
        mobileCard={(valor) => (
          <div className="border-border/60 bg-card flex w-full flex-col gap-2 rounded-xl border p-4">
            <span className="text-sm font-semibold">{valor.nombre}</span>
            <span className="text-muted-foreground text-xs">{vigencia(valor)}</span>
            <Estado valor={valor} />
            {puedeEditar && acciones(valor)}
          </div>
        )}
        toolbarActions={
          puedeEditar && tabla?.admiteNuevos ? (
            <Button onClick={() => setEnEdicion(null)} className="gap-2">
              <HugeiconsIcon icon={PlusSignIcon} className="h-4 w-4" />
              Nuevo valor
            </Button>
          ) : undefined
        }
      />

      {tabla && enEdicion !== undefined && (
        <ValorModal
          slug={slug}
          tabla={tabla}
          valor={enEdicion}
          onCerrar={() => setEnEdicion(undefined)}
        />
      )}
      {dialogoBaja}
    </div>
  );
}

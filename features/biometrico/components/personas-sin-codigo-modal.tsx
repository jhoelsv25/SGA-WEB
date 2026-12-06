"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { UserSearch01Icon } from "@hugeicons/core-free-icons";
import { DataTable, DataTablePagination } from "@/components/common/data-table";
import { Modal } from "@/components/common/modal";
import { StatusBadge } from "@/components/common/status-badge";
import { Input } from "@/components/ui/input";
import { usePersonasSinCodigo } from "../hooks";
import type { PersonaSinCodigo } from "../types";

interface PersonasSinCodigoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const LIMITE = 10;

const columns: ColumnDef<PersonaSinCodigo>[] = [
  {
    accessorKey: "nombreCompleto",
    header: "Persona",
    cell: ({ row }) => <span className="text-sm font-medium">{row.original.nombreCompleto}</span>,
  },
  {
    accessorKey: "documento",
    header: "Documento",
    cell: ({ row }) => <span className="font-mono text-xs">{row.original.documento}</span>,
  },
  {
    accessorKey: "tipo",
    header: "Tipo",
    cell: ({ row }) => (
      <StatusBadge tone={row.original.tipo === "docente" ? "brand" : "info"} size="sm">
        {row.original.tipo === "docente" ? "Docente" : "Administrativo"}
      </StatusBadge>
    ),
  },
];

/** Personal vigente sin código biométrico: quienes nunca van a marcar en el reloj. */
export function PersonasSinCodigoModal({ open, onOpenChange }: PersonasSinCodigoModalProps) {
  const [texto, setTexto] = React.useState("");
  const [busqueda, setBusqueda] = React.useState("");
  const [pagina, setPagina] = React.useState(1);

  React.useEffect(() => {
    const t = setTimeout(() => {
      setBusqueda(texto.trim());
      setPagina(1);
    }, 400);
    return () => clearTimeout(t);
  }, [texto]);

  const { data, isLoading, isError, error, refetch } = usePersonasSinCodigo(
    { busqueda: busqueda || undefined, pagina, limite: LIMITE },
    open,
  );

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Personal sin código biométrico"
      description="Docentes y administrativos vigentes que no tienen código: nunca van a marcar en el reloj."
      icon={UserSearch01Icon}
      size="lg"
    >
      <div className="space-y-4">
        <Input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar por nombre o documento"
          aria-label="Buscar personal sin código"
        />
        <DataTable
          columns={columns}
          data={data?.datos ?? []}
          isLoading={isLoading}
          isError={isError}
          error={error}
          onRetry={() => void refetch()}
          pagination={false}
          hasActiveFilters={Boolean(busqueda)}
          caption="Personal sin código biométrico"
          emptyState={{
            title: "Todo el personal tiene código",
            description: "No hay docentes ni administrativos vigentes sin código biométrico.",
          }}
        />
        <DataTablePagination
          page={data?.pagina ?? 1}
          totalPages={data?.totalPaginas ?? 1}
          total={data?.total ?? 0}
          onFirstPage={() => setPagina(1)}
          onPreviousPage={() => setPagina((p) => Math.max(1, p - 1))}
          onNextPage={() => setPagina((p) => p + 1)}
          onLastPage={() => setPagina(data?.totalPaginas ?? 1)}
        />
      </div>
    </Modal>
  );
}

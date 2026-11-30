"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { Download01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { DataTable } from "@/components/common/data-table";
import { DateRangePicker } from "@/components/common/date-range-picker";
import { SelectOption } from "@/components/common/select";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { exportDataToSpreadsheet } from "@/lib/export-data";
import { formatDate } from "@/lib/formatters/date";
import { useHistorialJustificaciones, useMotivosJustificacion } from "../hooks";
import type { ResolucionJustificacion } from "../types";
import { EnlacesJustificacion } from "./enlaces-justificacion";

const TODOS = "todos";
const ETIQUETA_ESTADO = { aprobada: "Aprobada", rechazada: "Rechazada" } as const;
/** Resoluciones anteriores a la versión 7.0 no guardaron el rol. */
const SIN_ROL = "No registrado";

const sesionDe = (r: ResolucionJustificacion) =>
  `${formatDate(r.fechaSesion)} ${r.horaInicio}–${r.horaFin} · ${r.cursoNombre} · ${r.seccionNombre}`;

function Resultado({ r }: { r: ResolucionJustificacion }) {
  return (
    <StatusBadge tone={r.estado === "aprobada" ? "success" : "danger"} size="sm">
      {ETIQUETA_ESTADO[r.estado]}
    </StatusBadge>
  );
}

const columnas: ColumnDef<ResolucionJustificacion>[] = [
  {
    id: "resolucion",
    header: "Fecha y hora",
    cell: ({ row: { original: r } }) => (
      <p className="font-mono text-xs whitespace-nowrap">
        {formatDate(r.fechaResolucion)}
        <br />
        {r.horaResolucion}
      </p>
    ),
  },
  {
    id: "docente",
    header: "Docente y sesión",
    cell: ({ row: { original: r } }) => (
      <div className="min-w-48">
        <p className="text-sm font-medium">{r.docenteNombre}</p>
        <p className="text-muted-foreground text-xs">{sesionDe(r)}</p>
      </div>
    ),
  },
  {
    id: "motivo",
    header: "Motivo y documento",
    cell: ({ row: { original: r } }) => (
      <div className="min-w-36">
        <p className="text-sm">{r.motivo}</p>
        <EnlacesJustificacion documentoUrl={r.documentoUrl} archivoUrl={r.archivoUrl} />
      </div>
    ),
  },
  {
    id: "resultado",
    header: "Resultado",
    cell: ({ row: { original: r } }) => (
      <div className="space-y-1">
        <Resultado r={r} />
        {r.comentario && <p className="text-muted-foreground max-w-56 text-xs">{r.comentario}</p>}
      </div>
    ),
  },
  {
    id: "quien",
    header: "Resuelta por",
    cell: ({ row: { original: r } }) => (
      <div className="min-w-36">
        <p className="text-sm">{r.resueltaPor ?? "—"}</p>
        <p className="text-muted-foreground text-xs">Rol: {r.rol ?? SIN_ROL}</p>
      </div>
    ),
  },
];

/** RF-011 V7: todo lo ya resuelto, con fecha, hora, quién y con qué rol. */
export function HistorialJustificaciones() {
  const [rango, setRango] = React.useState<DateRange | undefined>();
  const [estado, setEstado] = React.useState(TODOS);
  const [motivo, setMotivo] = React.useState(TODOS);
  const [docente, setDocente] = React.useState(TODOS);
  const { data: motivos = [] } = useMotivosJustificacion();
  const desde = rango?.from ? format(rango.from, "yyyy-MM-dd") : undefined;
  const {
    data = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useHistorialJustificaciones({
    desde,
    // Con un solo día elegido se muestra ese día
    hasta: rango?.to ? format(rango.to, "yyyy-MM-dd") : desde,
    estado: estado === TODOS ? undefined : (estado as ResolucionJustificacion["estado"]),
    motivo: motivo === TODOS ? undefined : motivo,
  });

  const docentes = [...new Set(data.map((r) => r.docenteNombre))].sort((a, b) =>
    a.localeCompare(b, "es"),
  );
  const filas = docente === TODOS ? data : data.filter((r) => r.docenteNombre === docente);
  const hayFiltros = Boolean(rango) || [estado, motivo, docente].some((v) => v !== TODOS);

  const exportar = () =>
    exportDataToSpreadsheet<ResolucionJustificacion>({
      filename: "historial-justificaciones",
      sheetName: "Historial",
      data: filas,
      columns: [
        {
          key: "fechaResolucion",
          header: "Fecha",
          format: (_, r) => formatDate(r.fechaResolucion),
        },
        { key: "horaResolucion", header: "Hora" },
        { key: "docenteNombre", header: "Docente" },
        { key: "sesion", header: "Sesión", format: (_, r) => sesionDe(r) },
        { key: "motivo", header: "Motivo" },
        { key: "estado", header: "Resultado", format: (_, r) => ETIQUETA_ESTADO[r.estado] },
        { key: "comentario", header: "Comentario" },
        { key: "resueltaPor", header: "Resuelta por" },
        { key: "rol", header: "Rol", format: (_, r) => r.rol ?? SIN_ROL },
      ],
    });

  return (
    <div className="flex flex-col gap-3">
      <div className="border-border/80 bg-card grid gap-3 rounded-2xl border p-3.5 shadow-xs sm:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
        <DateRangePicker
          dateRange={rango}
          onSelect={setRango}
          placeholder="Fecha de resolución"
          className="min-h-10 sm:w-full"
        />
        <SelectOption
          options={[
            { value: TODOS, label: "Todos los resultados" },
            { value: "aprobada", label: ETIQUETA_ESTADO.aprobada },
            { value: "rechazada", label: ETIQUETA_ESTADO.rechazada },
          ]}
          value={estado}
          onSelect={setEstado}
          placeholder="Resultado"
        />
        <SelectOption
          options={[
            { value: TODOS, label: "Todos los motivos" },
            ...motivos.map((m) => ({ value: m.codigo, label: m.etiqueta })),
          ]}
          value={motivo}
          onSelect={setMotivo}
          placeholder="Motivo"
        />
        <SelectOption
          options={[
            { value: TODOS, label: "Todos los docentes" },
            ...docentes.map((nombre) => ({ value: nombre, label: nombre })),
          ]}
          value={docente}
          onSelect={setDocente}
          placeholder="Docente"
        />
        <Button
          type="button"
          variant="outline"
          className="min-h-10 gap-2"
          disabled={filas.length === 0}
          onClick={exportar}
        >
          <HugeiconsIcon icon={Download01Icon} className="size-4" aria-hidden="true" />
          Exportar a Excel
        </Button>
      </div>

      <DataTable
        columns={columnas}
        data={filas}
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => void refetch()}
        hasActiveFilters={hayFiltros}
        caption="Historial de justificaciones"
        emptyState={{
          title: hayFiltros ? "Nada cumple los filtros" : "Aún no hay justificaciones resueltas",
          description: hayFiltros
            ? "Pruebe quitando algún filtro."
            : "Al aprobar o rechazar una solicitud, quedará aquí.",
        }}
        mobileCard={(r) => (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-xs">
                {formatDate(r.fechaResolucion)} {r.horaResolucion}
              </p>
              <Resultado r={r} />
            </div>
            <p className="text-sm font-medium">{r.docenteNombre}</p>
            <p className="text-muted-foreground text-xs">{sesionDe(r)}</p>
            <p className="text-sm">{r.motivo}</p>
            {r.comentario && <p className="text-muted-foreground text-xs">{r.comentario}</p>}
            <p className="text-xs">
              Resuelta por {r.resueltaPor ?? "—"} · Rol: {r.rol ?? SIN_ROL}
            </p>
            <EnlacesJustificacion documentoUrl={r.documentoUrl} archivoUrl={r.archivoUrl} />
          </div>
        )}
      />
    </div>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { FingerPrintIcon } from "@hugeicons/core-free-icons";
import { DataTable } from "@/components/common/data-table";
import { PageHeader } from "@/components/common/page-header";
import { PageState } from "@/components/common/page-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiClient, handleApiError } from "@/lib/api-client";
import { formatDateTime } from "@/lib/formatters/date";
import { ORIGENES, hoyEnColegio } from "../control/utils";
import { marcacionesKeys } from "../hooks";
import type { Conciliacion, MarcaReloj, PersonaConciliada } from "./types";
import type { MarcacionApi } from "../types";

/** La hora del reloj ya viene en hora del colegio: solo se reordena, sin convertir de zona. */
const fechaHoraDelReloj = (valor: string) =>
  `${valor.slice(8, 10)}/${valor.slice(5, 7)}/${valor.slice(0, 4)} ${valor.slice(11, 16)}`;

function useConciliacion(fecha: string) {
  return useQuery({
    queryKey: [...marcacionesKeys.all, "conciliacion", fecha] as const,
    queryFn: async () => {
      try {
        const { data } = await apiClient.get<Conciliacion>("/marcaciones/conciliacion", {
          params: { fecha },
        });
        return data;
      } catch (error) {
        handleApiError(error, "No se pudo cargar la conciliación.");
      }
    },
  });
}

function Marca({ marca }: { marca: MarcacionApi | null }) {
  if (!marca) return <span className="text-muted-foreground">—</span>;
  return (
    <div>
      <p className="font-mono font-semibold">{marca.fechaHora.slice(11, 16)}</p>
      <p className="text-muted-foreground">{ORIGENES[marca.origen]}</p>
    </div>
  );
}

const textoReloj = (m: MarcaReloj) => `${m.hora} · ${m.estado}${m.motivo ? `: ${m.motivo}` : ""}`;

function Reloj({ marcas }: { marcas: MarcaReloj[] }) {
  if (marcas.length === 0) return <span className="text-muted-foreground">Sin marcas</span>;
  return (
    <ul className="max-w-64 space-y-0.5 whitespace-normal">
      {marcas.map((m, i) => (
        <li key={`${m.hora}-${i}`}>{textoReloj(m)}</li>
      ))}
    </ul>
  );
}

function resumenClases(p: PersonaConciliada) {
  if (p.sesiones.length === 0) return "Sin clases";
  const firmadas = p.sesiones.filter((s) => s.horaIngreso).length;
  return `${firmadas} de ${p.sesiones.length} firmadas`;
}

function Observaciones({ lista }: { lista: string[] }) {
  if (lista.length === 0) return <span className="text-muted-foreground">Sin observaciones</span>;
  return (
    <ul className="text-warning-text max-w-72 space-y-0.5 font-medium whitespace-normal">
      {lista.map((o) => (
        <li key={o}>{o}</li>
      ))}
    </ul>
  );
}

const columnas: ColumnDef<PersonaConciliada>[] = [
  {
    accessorKey: "nombreCompleto",
    header: "Persona",
    cell: ({ row }) => <span className="font-semibold">{row.original.nombreCompleto}</span>,
  },
  { id: "entrada", header: "Entrada", cell: ({ row }) => <Marca marca={row.original.entrada} /> },
  { id: "salida", header: "Salida", cell: ({ row }) => <Marca marca={row.original.salida} /> },
  {
    id: "reloj",
    header: "Reloj biométrico",
    cell: ({ row }) => <Reloj marcas={row.original.reloj} />,
  },
  { id: "clases", header: "Kiosko de sesiones", cell: ({ row }) => resumenClases(row.original) },
  {
    id: "observaciones",
    header: "Observaciones",
    cell: ({ row }) => <Observaciones lista={row.original.observaciones} />,
  },
];

export function ConciliacionPage() {
  const hoy = hoyEnColegio();
  const [fecha, setFecha] = React.useState(hoy);
  const [soloObservadas, setSoloObservadas] = React.useState(true);
  const consulta = useConciliacion(fecha);
  const data = consulta.data;
  const observadas = data?.personas.filter((p) => p.observaciones.length > 0) ?? [];
  const filas = soloObservadas ? observadas : (data?.personas ?? []);

  return (
    <div className="animate-in fade-in-50 space-y-6 duration-300">
      <PageHeader
        title="Conciliación de marcas"
        description="Reloj biométrico, kiosko de asistencia, registro manual y firmas de clase de un mismo día."
        icon={FingerPrintIcon}
        breadcrumbs={[
          { label: "Inicio", href: "/admin/dashboard" },
          { label: "Conciliación de marcas" },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/admin/marcacion-manual">Registrar marcación manual</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/admin/sesiones-hoy">Seguimiento de sesiones</Link>
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <Input
          type="date"
          aria-label="Fecha"
          value={fecha}
          max={hoy}
          onChange={(e) => e.target.value && e.target.value <= hoy && setFecha(e.target.value)}
          className="h-10 w-44 rounded-full"
        />
        <Button
          type="button"
          variant={soloObservadas ? "default" : "outline"}
          aria-pressed={soloObservadas}
          onClick={() => setSoloObservadas(true)}
        >
          Con observaciones ({observadas.length})
        </Button>
        <Button
          type="button"
          variant={soloObservadas ? "outline" : "default"}
          aria-pressed={!soloObservadas}
          onClick={() => setSoloObservadas(false)}
        >
          Todas con marcas ({data?.personas.length ?? 0})
        </Button>
      </div>

      <PageState
        isLoading={consulta.isLoading}
        isError={consulta.isError}
        error={consulta.error}
        onRetry={() => void consulta.refetch()}
        errorTitle="No se pudo cargar la conciliación"
      >
        <div className="space-y-6">
          <section
            aria-labelledby="sincronizacion"
            className="border-border/60 bg-card space-y-2 rounded-2xl border p-4"
          >
            <h2 id="sincronizacion" className="text-sm font-bold">
              Sincronización del reloj
            </h2>
            {data?.sincronizaciones.length ? (
              <ul className="space-y-1 text-xs">
                {data.sincronizaciones.map((s) => (
                  <li key={s.relojSerie}>
                    Reloj {s.relojSerie}: última sincronización{" "}
                    {formatDateTime(s.ultimaSincronizacion)} · última marca recibida{" "}
                    {fechaHoraDelReloj(s.ultimaMarca)}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-xs">
                Todavía no se recibieron marcas de ningún reloj.
              </p>
            )}
          </section>

          <DataTable
            key={`${fecha}-${soloObservadas}`}
            columns={columnas}
            data={filas}
            searchKey="nombreCompleto"
            searchPlaceholder="Buscar persona..."
            caption="Conciliación de marcas del día"
            emptyState={{
              title: soloObservadas ? "Sin observaciones" : "Sin marcas",
              description: soloObservadas
                ? "Las marcas de este día no muestran diferencias."
                : "Nadie registró marcas ni firmas en esta fecha.",
            }}
            mobileCard={(p) => (
              <div className="border-border/60 bg-card space-y-2 rounded-xl border p-4 text-xs">
                <p className="text-sm font-semibold">{p.nombreCompleto}</p>
                <p>
                  Entrada {p.entrada?.fechaHora.slice(11, 16) ?? "—"} · Salida{" "}
                  {p.salida?.fechaHora.slice(11, 16) ?? "—"} · {resumenClases(p)}
                </p>
                <Observaciones lista={p.observaciones} />
              </div>
            )}
          />

          {data && data.marcasSinPersona.length > 0 && (
            <section
              aria-labelledby="sin-persona"
              className="border-warning/40 bg-warning/10 space-y-2 rounded-2xl border p-4"
            >
              <h2 id="sin-persona" className="text-sm font-bold">
                Marcas del reloj sin personal asociado
              </h2>
              <ul className="space-y-1 text-xs">
                {data.marcasSinPersona.map((m, i) => (
                  <li key={`${m.codigo}-${m.hora}-${i}`}>
                    Código {m.codigo} · {textoReloj(m)}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </PageState>
    </div>
  );
}

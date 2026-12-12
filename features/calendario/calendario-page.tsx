"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { PageState } from "@/components/common/page-state";
import { Button } from "@/components/ui/button";
import { useAnioLectivo } from "@/features/anio-escolar/anio-lectivo-context";
import { useListFilters } from "@/hooks/use-list-filters";
import { calendarioFilterDefs } from "./config";
import { EventoModal } from "./components/modals/evento-modal";
import { FeriadosModal } from "./components/modals/feriados-modal";
import {
  useCalendarioQuery,
  useDeleteEventoMutation,
  useEsAdministrador,
  usePuedeRegistrarCalendario,
} from "./hooks";
import type { EventoCalendario } from "./types";
import { desplazarMes } from "./utils";
import { CalendarioDelMes } from "./views";

export function CalendarioPage() {
  const puedeRegistrar = usePuedeRegistrarCalendario();
  const esAdmin = useEsAdministrador();
  const { anio: anioLectivo, cargando: cargandoAnio } = useAnioLectivo();
  const anioId = anioLectivo?.id;
  const listFilters = useListFilters(calendarioFilterDefs, { resetPageOnFilter: false });
  const [cursores, setCursores] = React.useState<Record<string, { anio?: number; mes?: number }>>(
    {},
  );
  const cursor = anioId ? (cursores[anioId] ?? {}) : {};
  const consulta = useCalendarioQuery(cursor.mes, cursor.anio, anioId, !cargandoAnio);
  const eliminar = useDeleteEventoMutation();
  const [formulario, setFormulario] = React.useState<null | {
    evento?: EventoCalendario;
    dia?: string;
  }>(null);
  const [aEliminar, setAEliminar] = React.useState<EventoCalendario | null>(null);
  const [verFeriados, setVerFeriados] = React.useState(false);

  const data = consulta.data;
  const anioVisible = cursor.anio ?? (data ? Number(data.desde.slice(0, 4)) : undefined);
  const mesVisible = cursor.mes ?? (data ? Number(data.desde.slice(5, 7)) : undefined);

  // En computadora ocupa el alto visible: se reduce el margen del panel y se resta la cabecera.
  return (
    <div className="animate-in fade-in-50 flex flex-col gap-3 duration-300 md:-m-2 md:h-[calc(100dvh-5.5rem)] md:min-h-136 lg:-m-4">
      <h1 className="sr-only">Calendario escolar</h1>

      <PageState
        isLoading={cargandoAnio || consulta.isLoading}
        isError={consulta.isError}
        error={consulta.error}
        onRetry={() => void consulta.refetch()}
        errorTitle="No se pudo cargar el calendario"
        errorProps={{
          description: (
            <div className="space-y-3">
              <p>{(consulta.error as Error)?.message || "No hay un año académico en curso."}</p>
              {esAdmin ? (
                <div>
                  <Button asChild size="sm">
                    <Link href="/admin/academic-years">Ir al año académico</Link>
                  </Button>
                </div>
              ) : null}
            </div>
          ),
        }}
      >
        {data && anioVisible && mesVisible ? (
          <CalendarioDelMes
            anioVisible={anioVisible}
            mesVisible={mesVisible}
            anioEscolar={data.anio}
            desde={data.desde}
            hasta={data.hasta}
            eventos={data.eventos}
            busqueda={listFilters.getString("q")}
            ocultos={listFilters.getArray("ocultar")}
            clases={listFilters.getString("clases")}
            listFilters={listFilters}
            isRefreshing={consulta.isFetching}
            onRefresh={() => {
              void consulta.refetch();
            }}
            puedeRegistrar={puedeRegistrar}
            acciones={
              puedeRegistrar ? (
                <div className="flex flex-wrap gap-2 self-start">
                  <Button
                    variant="outline"
                    onClick={() => setFormulario({})}
                    className="bg-card h-12 gap-2 rounded-2xl px-5 text-sm font-semibold shadow-md"
                  >
                    <HugeiconsIcon icon={PlusSignIcon} className="text-primary size-5" />
                    Registrar evento
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setVerFeriados(true)}
                    className="bg-card h-12 gap-2 rounded-2xl px-5 text-sm font-semibold shadow-md"
                  >
                    <HugeiconsIcon icon={Calendar03Icon} className="text-primary size-5" />
                    Feriados
                  </Button>
                </div>
              ) : null
            }
            onMesAnterior={() => {
              if (!anioId) return;
              setCursores((actual) => ({
                ...actual,
                [anioId]: desplazarMes(anioVisible, mesVisible, -1),
              }));
            }}
            onMesSiguiente={() => {
              if (!anioId) return;
              setCursores((actual) => ({
                ...actual,
                [anioId]: desplazarMes(anioVisible, mesVisible, 1),
              }));
            }}
            onHoy={() => {
              if (!anioId) return;
              const fecha = new Date();
              setCursores((actual) => ({
                ...actual,
                [anioId]: { anio: fecha.getFullYear(), mes: fecha.getMonth() + 1 },
              }));
            }}
            onSeleccionarDia={puedeRegistrar ? (dia) => setFormulario({ dia }) : undefined}
            onEditar={(evento) => setFormulario({ evento })}
            onEliminar={setAEliminar}
          />
        ) : null}
      </PageState>

      <EventoModal
        open={formulario !== null}
        onOpenChange={(abierto) => {
          if (!abierto) setFormulario(null);
        }}
        evento={formulario?.evento}
        dia={formulario?.dia}
        anioAcademicoId={data?.anioAcademicoId ?? ""}
      />
      {verFeriados && (
        <FeriadosModal
          open
          onOpenChange={setVerFeriados}
          anioInicial={anioVisible ?? new Date().getFullYear()}
        />
      )}
      <ConfirmDialog
        open={aEliminar !== null}
        onOpenChange={(abierto) => {
          if (!abierto) setAEliminar(null);
        }}
        title="Dar de baja el evento"
        description={`«${aEliminar?.titulo ?? ""}» dejará de contar en el calendario escolar. No se borra: queda en el historial.`}
        variant="danger"
        confirmText="Dar de baja"
        onConfirm={() => {
          if (aEliminar) eliminar.mutate(aEliminar.id);
        }}
      />
    </div>
  );
}

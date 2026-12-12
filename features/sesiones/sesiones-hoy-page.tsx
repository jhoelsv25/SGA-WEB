"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertCircleIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  RefreshIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { DataTable } from "@/components/common/data-table";
import { PageHeader } from "@/components/common/page-header";
import { PageState } from "@/components/common/page-state";
import { SelectOption } from "@/components/common/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePuedeGestionarAusencias } from "@/features/ausencias-docente/hooks";
import { RegistrarAusenciaModal } from "@/features/ausencias-docente/components/registro";
import { ModalHorasReales } from "@/features/planificacion-sesiones";
import {
  CalendarioSesiones,
  ModalContingencia,
  ModalDetalleSesion,
  ModalCorregirTema,
  ModalReemplazo,
  SalidasSinFirma,
  TarjetasSesionesHoy,
  useContingenciaDisponible,
  useEdicionTemaDisponible,
} from "./components";
import { getSesionesHoyColumns } from "./views";
import { usePanelSesionesHoy, usePanelSesionesSemana, usePuedeGestionarSesiones } from "./hooks";
import { AccionesSesionHoy } from "./views/columns/sesiones-hoy-columns";
import { claveDeFecha, lunesDe, sumarDias } from "./utils/semana";
import type { Sesion, SesionPanel } from "./types";

const TODAS = "todas";

export function SesionesHoyPage() {
  const { data, isLoading, isError, error, refetch, isFetching } = usePanelSesionesHoy();
  const puedeGestionar = usePuedeGestionarSesiones();
  const puedeGestionarAusencias = usePuedeGestionarAusencias();
  const puedeFirmarContingencia = useContingenciaDisponible();
  const puedeCorregirTema = useEdicionTemaDisponible();
  const [aCorregirTema, setACorregirTema] = React.useState<Sesion | null>(null);
  const [aFirmar, setAFirmar] = React.useState<Sesion | null>(null);
  const [aReemplazar, setAReemplazar] = React.useState<Sesion | null>(null);
  const [aRegistrarAusencia, setARegistrarAusencia] = React.useState<Sesion | null>(null);
  const [aHorasReales, setAHorasReales] = React.useState<Sesion | null>(null);

  // Filtros reactivos
  const [busqueda, setBusqueda] = React.useState("");
  const [filtroEstado, setFiltroEstado] = React.useState<
    "todas" | "alertas" | "firmadas" | "pendientes"
  >("todas");

  const [vista, setVista] = React.useState<"semana" | "tarjetas" | "lista">("semana");
  const [lunes, setLunes] = React.useState(() => lunesDe(claveDeFecha(new Date())));
  const [verDetalle, setVerDetalle] = React.useState<SesionPanel | null>(null);
  const { data: dataSemana } = usePanelSesionesSemana(
    lunes,
    sumarDias(lunes, 6),
    vista === "semana",
  );
  const [filtroSeccion, setFiltroSeccion] = React.useState(TODAS);
  const [filtroDocente, setFiltroDocente] = React.useState(TODAS);

  const handleReemplazo = React.useCallback((sesion: SesionPanel) => {
    setAReemplazar(sesion);
  }, []);

  const handleRegistrarAusencia = React.useCallback((sesion: SesionPanel) => {
    setARegistrarAusencia(sesion);
  }, []);

  const opcionesAcciones = React.useMemo(
    () => ({
      puedeGestionar,
      puedeGestionarAusencias,
      onReemplazo: handleReemplazo,
      onRegistrarAusencia: handleRegistrarAusencia,
      onHorasReales: setAHorasReales,
      puedeFirmarContingencia,
      onContingencia: setAFirmar,
      puedeCorregirTema,
      onCorregirTema: setACorregirTema,
    }),
    [
      puedeGestionar,
      puedeGestionarAusencias,
      puedeFirmarContingencia,
      puedeCorregirTema,
      handleReemplazo,
      handleRegistrarAusencia,
    ],
  );
  const columns = React.useMemo(() => getSesionesHoyColumns(opcionesAcciones), [opcionesAcciones]);

  // Cálculos de métricas ejecutivas
  const metricas = React.useMemo(() => {
    const sesiones = data?.sesiones ?? [];
    const total = sesiones.length;
    const alertasSesiones = sesiones.filter((s) => s.alerta || s.alertaSalida).length;
    const alertas = data?.totalAlertas ?? alertasSesiones;
    const firmadas = sesiones.filter((s) =>
      ["cumplida", "parcial", "en_curso"].includes(s.estado),
    ).length;
    const pendientes = sesiones.filter((s) => s.estado === "pendiente" && !s.alerta).length;

    return { total, alertas, alertasSesiones, firmadas, pendientes };
  }, [data]);

  // La semana trae su propio listado; «hoy» y la lista usan el panel del día.
  const fuente = React.useMemo(
    () => (vista === "semana" ? (dataSemana?.sesiones ?? []) : (data?.sesiones ?? [])),
    [vista, dataSemana?.sesiones, data?.sesiones],
  );

  const opciones = React.useMemo(() => {
    const unicas = (valores: string[]) =>
      [...new Set(valores)]
        .sort((a, b) => a.localeCompare(b, "es", { numeric: true }))
        .map((v) => ({ value: v, label: v }));
    const sesiones = fuente;
    return {
      secciones: unicas(sesiones.map((s) => s.seccionNombre)),
      docentes: unicas(sesiones.map((s) => s.docenteNombre)),
    };
  }, [fuente]);

  const hayFiltros =
    Boolean(busqueda) ||
    filtroEstado !== "todas" ||
    filtroSeccion !== TODAS ||
    filtroDocente !== TODAS;

  // Filtrado reactivo de sesiones
  const sesionesFiltradas = React.useMemo(() => {
    const sesiones = fuente;
    return sesiones.filter((s) => {
      const matchBusqueda =
        !busqueda ||
        s.docenteNombre.toLowerCase().includes(busqueda.toLowerCase()) ||
        s.cursoNombre.toLowerCase().includes(busqueda.toLowerCase()) ||
        s.seccionNombre.toLowerCase().includes(busqueda.toLowerCase()) ||
        (s.tema && s.tema.toLowerCase().includes(busqueda.toLowerCase()));

      let matchEstado = true;
      if (filtroEstado === "alertas") matchEstado = Boolean(s.alerta || s.alertaSalida);
      else if (filtroEstado === "firmadas") {
        matchEstado = ["cumplida", "parcial", "en_curso"].includes(s.estado);
      } else if (filtroEstado === "pendientes") {
        matchEstado = s.estado === "pendiente" && !s.alerta;
      }

      return (
        matchBusqueda &&
        matchEstado &&
        (filtroSeccion === TODAS || s.seccionNombre === filtroSeccion) &&
        (filtroDocente === TODAS || s.docenteNombre === filtroDocente)
      );
    });
  }, [fuente, busqueda, filtroEstado, filtroSeccion, filtroDocente]);

  return (
    <div className="animate-in fade-in-50 flex flex-col gap-6 duration-300">
      <PageHeader
        title="Seguimiento de sesiones"
        description="Quién firmó cada sesión, a qué hora y con qué tema. Se actualiza solo cada 30 segundos."
        icon={Clock01Icon}
        breadcrumbs={[
          { label: "Inicio", href: "/admin/dashboard" },
          { label: "Seguimiento de sesiones" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              asChild
              variant="outline"
              className="min-h-10 rounded-full px-3.5 text-xs font-semibold"
            >
              <Link href="/admin/sesiones-hoy/planificaciones">Planificaciones por bimestre</Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void refetch()}
              disabled={isFetching}
              aria-label="Actualizar sesiones"
              className="min-h-10 gap-1.5 rounded-full px-3.5 text-xs font-semibold shadow-2xs"
            >
              <HugeiconsIcon
                icon={RefreshIcon}
                className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Actualizar en vivo</span>
            </Button>
          </div>
        }
      />

      <PageState
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => void refetch()}
        errorTitle="No se pudo cargar el panel de sesiones"
      >
        {data && (
          <div className="space-y-6">
            {/* KPI Cards Ejecutivas */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="border-border/80 bg-card flex flex-col justify-between rounded-2xl border p-4 shadow-xs">
                <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
                  <HugeiconsIcon icon={Clock01Icon} size={15} />
                  <span>Programadas</span>
                </span>
                <p className="text-foreground mt-2 text-2xl font-extrabold tracking-tight">
                  {metricas.total}
                </p>
                <span className="text-muted-foreground/80 text-[11px]">En la jornada de hoy</span>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 shadow-xs">
                <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} size={15} />
                  <span>Firmadas / En curso</span>
                </span>
                <p className="mt-2 text-2xl font-extrabold tracking-tight text-emerald-700 dark:text-emerald-400">
                  {metricas.firmadas}
                </p>
                <span className="text-[11px] text-emerald-600/80 dark:text-emerald-400/80">
                  {metricas.total > 0
                    ? `${Math.round((metricas.firmadas / metricas.total) * 100)}% del total`
                    : "0%"}
                </span>
              </div>

              <div
                className={`flex flex-col justify-between rounded-2xl border p-4 shadow-xs ${
                  metricas.alertas > 0
                    ? "border-destructive/30 bg-destructive/5 text-destructive"
                    : "border-border/80 bg-card text-muted-foreground"
                }`}
              >
                <span className="flex items-center gap-1.5 text-xs font-medium">
                  <HugeiconsIcon icon={AlertCircleIcon} size={15} />
                  <span>Alertas</span>
                </span>
                <p
                  className={`mt-2 text-2xl font-extrabold tracking-tight ${
                    metricas.alertas > 0 ? "text-destructive" : "text-foreground"
                  }`}
                >
                  {metricas.alertas}
                </p>
                <span className="text-[11px]">
                  {metricas.alertas > 0 ? "Requieren seguimiento" : "Todo bajo control"}
                </span>
              </div>

              <div className="border-border/80 bg-card flex flex-col justify-between rounded-2xl border p-4 shadow-xs">
                <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
                  <HugeiconsIcon icon={Clock01Icon} size={15} />
                  <span>Pendientes</span>
                </span>
                <p className="text-foreground mt-2 text-2xl font-extrabold tracking-tight">
                  {metricas.pendientes}
                </p>
                <span className="text-muted-foreground/80 text-[11px]">
                  Por iniciar en su horario
                </span>
              </div>
            </div>

            {data.alertasMinutos.length > 0 && (
              <section
                aria-label="Minutos perdidos"
                className="border-warning/30 bg-warning/10 space-y-2 rounded-2xl border p-4"
              >
                <h2 className="text-sm font-semibold">Minutos perdidos sobre el umbral</h2>
                <ul className="space-y-1">
                  {data.alertasMinutos.map((a) => (
                    <li key={`${a.docenteId}-${a.periodo}`} className="text-sm">
                      {a.mensaje}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Barra de Búsqueda y Filtros Rápidos */}
            <div className="border-border/80 bg-card flex flex-col justify-between gap-3 rounded-2xl border p-4 shadow-xs sm:flex-row sm:items-center">
              <div className="relative max-w-md min-w-60 flex-1">
                <HugeiconsIcon
                  icon={Search01Icon}
                  size={16}
                  className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
                />
                <Input
                  placeholder="Buscar docente, curso, sección o tema..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="h-9 rounded-xl pr-3 pl-9 text-xs"
                />
              </div>

              {/* Segmented Pills de Estado */}
              <div className="bg-muted/60 flex flex-wrap items-center rounded-xl p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setFiltroEstado("todas")}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                    filtroEstado === "todas"
                      ? "bg-card text-foreground font-semibold shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Todas ({metricas.total})
                </button>
                <button
                  type="button"
                  onClick={() => setFiltroEstado("alertas")}
                  className={`flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                    filtroEstado === "alertas"
                      ? "bg-card text-destructive font-semibold shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {metricas.alertas > 0 && (
                    <span className="bg-destructive size-1.5 rounded-full" />
                  )}
                  <span>Alertas ({metricas.alertasSesiones})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFiltroEstado("firmadas")}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                    filtroEstado === "firmadas"
                      ? "bg-card font-semibold text-emerald-700 shadow-xs dark:text-emerald-400"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Firmadas ({metricas.firmadas})
                </button>
                <button
                  type="button"
                  onClick={() => setFiltroEstado("pendientes")}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                    filtroEstado === "pendientes"
                      ? "bg-card text-foreground font-semibold shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Pendientes ({metricas.pendientes})
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <SelectOption
                className="sm:w-56"
                options={[{ value: TODAS, label: "Todas las secciones" }, ...opciones.secciones]}
                value={filtroSeccion}
                onSelect={setFiltroSeccion}
              />
              <SelectOption
                className="sm:w-80"
                options={[{ value: TODAS, label: "Todos los docentes" }, ...opciones.docentes]}
                value={filtroDocente}
                onSelect={setFiltroDocente}
              />
            </div>

            <div
              role="tablist"
              aria-label="Forma de ver las sesiones"
              className="bg-muted/70 border-border/50 inline-flex w-fit rounded-xl border p-1"
            >
              {(["semana", "tarjetas", "lista"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  aria-selected={vista === v}
                  onClick={() => setVista(v)}
                  className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-all ${
                    vista === v ? "bg-card text-foreground shadow-xs" : "text-muted-foreground"
                  }`}
                >
                  {v === "semana"
                    ? "Calendario semanal"
                    : v === "tarjetas"
                      ? "Hoy por horas"
                      : "Lista"}
                </button>
              ))}
            </div>

            {vista === "semana" ? (
              <CalendarioSesiones
                sesiones={sesionesFiltradas}
                semana={lunes}
                onCambiarSemana={setLunes}
                onSeleccionar={setVerDetalle}
              />
            ) : vista === "tarjetas" ? (
              <TarjetasSesionesHoy
                sesiones={sesionesFiltradas}
                opciones={opcionesAcciones}
                onSeleccionar={setVerDetalle}
              />
            ) : (
              <DataTable
                // Al cambiar un filtro se vuelve a la primera página
                key={[busqueda, filtroEstado, filtroSeccion, filtroDocente].join("|")}
                columns={columns}
                data={sesionesFiltradas}
                conservarPagina
                caption="Supervisión en vivo de sesiones de clase del día"
                emptyState={{
                  title: hayFiltros
                    ? "No se encontraron sesiones"
                    : "No hay sesiones programadas hoy",
                  description: hayFiltros
                    ? "Prueba cambiando el término de búsqueda o el filtro seleccionado."
                    : "Puede ser un día sin clases, vacaciones o aún no hay horarios con docente.",
                }}
              />
            )}
          </div>
        )}
      </PageState>

      <SalidasSinFirma />

      <ModalContingencia
        sesion={aFirmar}
        onOpenChange={(abierto) => !abierto && setAFirmar(null)}
      />

      <ModalDetalleSesion
        sesion={verDetalle}
        otras={fuente}
        onClose={() => setVerDetalle(null)}
        acciones={
          verDetalle ? (
            <AccionesSesionHoy sesion={verDetalle} opciones={opcionesAcciones} />
          ) : undefined
        }
      />
      <ModalCorregirTema
        sesion={aCorregirTema}
        onOpenChange={(abierto) => !abierto && setACorregirTema(null)}
      />

      <ModalReemplazo
        sesion={aReemplazar}
        onOpenChange={(abierto) => !abierto && setAReemplazar(null)}
      />

      <RegistrarAusenciaModal
        sesion={aRegistrarAusencia}
        open={Boolean(aRegistrarAusencia)}
        onOpenChange={(abierto) => !abierto && setARegistrarAusencia(null)}
      />
      <ModalHorasReales
        sesion={aHorasReales}
        onOpenChange={(abierto) => !abierto && setAHorasReales(null)}
      />
    </div>
  );
}

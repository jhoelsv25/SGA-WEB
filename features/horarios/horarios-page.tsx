"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Calendar03Icon,
  Clock01Icon,
  FileEditIcon,
  School01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/common/modal";
import { PageHeader } from "@/components/common/page-header";
import { PageState } from "@/components/common/page-state";
import { StatusBadge } from "@/components/common/status-badge";
import { useAnioVigenteQuery } from "@/features/anio-escolar/hooks";
import { useGradosQuery } from "@/features/grados";
import {
  HistoricoObservacionesHorario,
  useObservacionesHorarioQuery,
} from "@/features/horarios-observaciones";
import { ImportarButton } from "@/features/importacion";
import {
  AvisoSeccionCerrada,
  AvisosYAdvertencias,
  HorariosDialogsContainer,
  HorariosHeaderActions,
  ModalResumenHoras,
  SelectorGradoSeccion,
} from "./components";
import {
  useCargaSeccionQuery,
  useCreateBloqueMutation,
  useCrearBloquesLoteMutation,
  useDeleteBloqueMutation,
  useGrillaPropuestaQuery,
  useHorarioSeccionQuery,
  useHorariosDialogs,
  useHorariosSeleccion,
  useProponerHorarioIaMutation,
  usePuedeGestionarHorarios,
} from "./hooks";
import type { BloqueHorario, PropuestaHorarioIaResponse } from "./types";
import { GrillaSemanal } from "./views";
import { ajustarHoraFinAlHueco } from "./utils";
import { toast } from "@/lib/toast";

export function HorariosPage() {
  const permisoGestionar = usePuedeGestionarHorarios();
  const { data: anioVigente } = useAnioVigenteQuery();

  // 1. Cargar grados escolares
  const {
    data: grados = [],
    isLoading: isLoadingGrados,
    isError: isErrorGrados,
    refetch: refetchGrados,
  } = useGradosQuery();

  // Hook de selección sincronizada con la URL de grado, sección y docente
  const {
    gradoId,
    seccionesDelGrado,
    isLoadingSeccionesGrado,
    isErrorSecciones,
    seccionId,
    seccionActual,
    seccionesMismoGrado,
    docenteFiltroId: docenteUrlId,
    seleccionarGrado,
    seleccionarSeccion,
    seleccionarDocente,
  } = useHorariosSeleccion(grados, isLoadingGrados);

  const seccionCerrada = seccionActual?.estado === "cerrada";
  const puedeGestionar = permisoGestionar && !seccionCerrada;
  // 3. Cargar horario de la sección seleccionada
  const {
    data: horarioData,
    isLoading: isLoadingHorario,
    isError: isErrorHorario,
    error: errorHorario,
    refetch: refetchHorario,
  } = useHorarioSeccionQuery(seccionId);

  // 4. Cargar carga académica de la sección
  const { data: cargaData, isLoading: isLoadingCarga } = useCargaSeccionQuery(seccionId);

  const [horaEntradaGrilla, setHoraEntradaGrilla] = useState<string | undefined>(undefined);
  const [grillaPropuestaActiva, setGrillaPropuestaActiva] = useState(false);

  const { data: grillaPropuestaData, isLoading: isLoadingPropuesta } = useGrillaPropuestaQuery(
    seccionId,
    horaEntradaGrilla,
    grillaPropuestaActiva,
  );

  const [mensajeVigencia, setMensajeVigencia] = useState<string | null>(null);

  const dialogs = useHorariosDialogs();
  const crearBloqueMutation = useCreateBloqueMutation();
  const deleteBloqueMutation = useDeleteBloqueMutation();
  const proponerIaMutation = useProponerHorarioIaMutation();
  const crearBloquesLoteMutation = useCrearBloquesLoteMutation();

  const [propuestaIa, setPropuestaIa] = useState<PropuestaHorarioIaResponse | null>(null);
  const [modalHorasOpen, setModalHorasOpen] = useState(false);
  const [modalObservacionesOpen, setModalObservacionesOpen] = useState(false);
  const [bloqueObservacion, setBloqueObservacion] = useState<
    (BloqueHorario & { fechaClase?: string | null }) | null
  >(null);
  const { data: observacionesResumen } = useObservacionesHorarioQuery(seccionId, {
    page: 1,
    limit: 1,
  });
  const totalObservacionesHorario = observacionesResumen?.meta.total ?? 0;

  const cargaItems = useMemo(() => cargaData?.items ?? [], [cargaData]);
  const bloquesHorario = useMemo(() => horarioData?.bloques ?? [], [horarioData]);
  const advertenciasPlan = useMemo(() => horarioData?.advertencias ?? [], [horarioData]);
  const resumenHoras = useMemo(() => horarioData?.resumenHoras ?? [], [horarioData]);
  const bloquesPropuestos = useMemo(() => {
    if (propuestaIa) {
      return propuestaIa.bloques.map((b) => ({
        diaSemana: b.diaSemana,
        horaInicio: b.horaInicio,
        horaFin: b.horaFin,
        tipoBloque: b.tipoBloque,
        cursoNombre: b.cursoNombre,
      }));
    }
    return grillaPropuestaActiva ? (grillaPropuestaData?.bloques ?? []) : [];
  }, [propuestaIa, grillaPropuestaActiva, grillaPropuestaData]);

  const docentesDeLaSeccion = useMemo(() => {
    const map = new Map<string, string>();
    cargaItems.forEach((item) => {
      if (item.docente) {
        map.set(item.docente.id, item.docente.nombreCompleto);
      }
    });
    return Array.from(map.entries())
      .map(([id, nombre]) => ({ id, nombre }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [cargaItems]);

  const docenteIdPorCursoSeccion = useMemo(() => {
    const mapa: Record<string, string> = {};
    cargaItems.forEach((item) => {
      if (item.docente?.id) {
        mapa[item.id] = item.docente.id;
      }
    });
    return mapa;
  }, [cargaItems]);

  const docenteFiltroId = useMemo(() => {
    if (!docenteUrlId) return null;
    if (isLoadingCarga) return docenteUrlId;
    return docentesDeLaSeccion.some((d) => d.id === docenteUrlId) ? docenteUrlId : null;
  }, [docenteUrlId, docentesDeLaSeccion, isLoadingCarga]);

  useEffect(() => {
    if (!isLoadingCarga && seccionId && docenteUrlId && !docenteFiltroId) {
      seleccionarDocente(null);
    }
  }, [docenteFiltroId, docenteUrlId, isLoadingCarga, seccionId, seleccionarDocente]);

  const totalesHoras = useMemo(() => {
    return resumenHoras.reduce(
      (acc, item) => {
        acc.horario += item.horasHorario;
        acc.plan += item.horasPlan;
        return acc;
      },
      { horario: 0, plan: 0 },
    );
  }, [resumenHoras]);

  const estaCuadrado = totalesHoras.horario === totalesHoras.plan && totalesHoras.plan > 0;

  const handleAsignarCursoASlot = async (
    diaSemana: number,
    horaInicio: string,
    horaFin: string,
    tipoBloque: "clase" | "receso",
    cursoSeccionId?: string | null,
  ) => {
    if (!seccionId) return;
    const horaFinAjustada = ajustarHoraFinAlHueco(diaSemana, horaInicio, horaFin, bloquesHorario);
    try {
      const res = await crearBloqueMutation.mutateAsync({
        seccionId,
        payload: {
          diaSemana,
          horaInicio,
          horaFin: horaFinAjustada,
          tipoBloque,
          cursoSeccionId: tipoBloque === "receso" ? null : (cursoSeccionId ?? null),
        },
      });
      if (res.mensaje) setMensajeVigencia(res.mensaje);
    } catch {
      // Notificado en toast
    }
  };

  const handleConfirmarEliminacion = async () => {
    if (!dialogs.bloqueAEliminar || !seccionId) return;
    try {
      await deleteBloqueMutation.mutateAsync({
        id: dialogs.bloqueAEliminar.id,
        seccionId,
      });
      dialogs.setEliminarDialogOpen(false);
      dialogs.setBloqueAEliminar(null);
    } catch {
      // Notificado en toast
    }
  };

  const handleProponerIa = async (valores: { horaEntrada?: string; preferencias?: string }) => {
    if (!seccionId) return;
    try {
      const res = await proponerIaMutation.mutateAsync({
        seccionId,
        horaEntrada: valores.horaEntrada,
        preferencias: valores.preferencias,
      });
      setGrillaPropuestaActiva(false);
      setPropuestaIa(res);
      dialogs.setProponerIaModalOpen(false);
      toast.success(
        res.usandoIa
          ? "Propuesta de horario generada con IA (sin cruces)."
          : "Propuesta de horario generada con algoritmo base (sin cruces).",
      );
    } catch {
      // Notificado en toast. El modal sigue abierto.
    }
  };

  const handleGuardarPropuestaIa = async () => {
    if (!seccionId || !propuestaIa) return;
    const bloquesAGuardar = propuestaIa.bloques
      .filter((b) => b.tipoBloque === "receso" || Boolean(b.cursoSeccionId))
      .map((b) => ({
        diaSemana: b.diaSemana,
        horaInicio: b.horaInicio,
        horaFin: b.horaFin,
        tipoBloque: b.tipoBloque,
        ...(b.tipoBloque === "clase" ? { cursoSeccionId: b.cursoSeccionId } : {}),
      }));
    if (bloquesAGuardar.length === 0) return;

    try {
      await crearBloquesLoteMutation.mutateAsync({
        seccionId,
        payload: {
          bloques: bloquesAGuardar,
          reemplazarExistentes: bloquesHorario.length > 0,
        },
      });
      setPropuestaIa(null);
    } catch {
      // Notificado en toast
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Horarios"
        description="Planificación de bloques y grilla semanal por sección escolar"
        icon={Calendar03Icon}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {permisoGestionar && (
              <ImportarButton
                tipo="horarios"
                label="Importar Excel"
                onSuccess={() => {
                  if (seccionId) void refetchHorario();
                }}
                className="h-11 min-h-11 rounded-full px-4 font-semibold"
              />
            )}
            <HorariosHeaderActions
              puedeGestionar={puedeGestionar}
              gradoId={gradoId}
              seccionId={seccionId}
              docenteId={docenteFiltroId}
              seccionesMismoGradoCount={seccionesMismoGrado.length}
              isLoadingPropuesta={isLoadingPropuesta}
              isLoadingIa={proponerIaMutation.isPending}
              grillaPropuestaActiva={grillaPropuestaActiva}
              onProponerGrilla={() => dialogs.setProponerModalOpen(true)}
              onProponerIa={() => dialogs.setProponerIaModalOpen(true)}
              onDescartarPropuesta={() => setGrillaPropuestaActiva(false)}
              onCopiarHorario={() => dialogs.setCopiarModalOpen(true)}
              onNuevoBloque={() => dialogs.abrirNuevoBloque(1, "", "", "clase", null)}
            />
          </div>
        }
      />

      <div className="border-border/80 bg-card rounded-xl border p-4 shadow-sm">
        <SelectorGradoSeccion
          grados={grados}
          gradoSeleccionadoId={gradoId}
          onSelectGrado={(gId) => {
            seleccionarGrado(gId);
            setGrillaPropuestaActiva(false);
            setMensajeVigencia(null);
          }}
          secciones={seccionesDelGrado}
          seccionSeleccionadaId={seccionId}
          onSelectSeccion={(sId) => {
            seleccionarSeccion(sId);
            setGrillaPropuestaActiva(false);
            setMensajeVigencia(null);
          }}
          isLoadingSecciones={isLoadingSeccionesGrado}
          docentes={docentesDeLaSeccion}
          docenteSeleccionadoId={docenteFiltroId}
          onSelectDocente={(dId) => seleccionarDocente(dId)}
        />
      </div>

      <PageState
        isLoading={isLoadingGrados || (Boolean(seccionId) && (isLoadingHorario || isLoadingCarga))}
        isError={isErrorGrados || isErrorSecciones || isErrorHorario}
        error={errorHorario}
        onRetry={() => {
          refetchGrados();
          refetchHorario();
        }}
        errorTitle="Error al cargar la información del horario"
        isEmpty={!seccionId}
        empty={{
          title: "Selecciona una sección escolar",
          description:
            "Elige un grado y una sección en los selectores superiores para visualizar y gestionar el horario de clases.",
          icon: School01Icon,
        }}
      >
        {seccionId && (
          <div className="space-y-4">
            {seccionCerrada && <AvisoSeccionCerrada />}

            {/* Mensaje de vigencia oficial sólo si existe */}
            {mensajeVigencia && (
              <AvisosYAdvertencias
                mensajeVigencia={mensajeVigencia}
                onDismissMensaje={() => setMensajeVigencia(null)}
              />
            )}

            {/* Banner de propuesta IA lista para guardar en lote */}
            {propuestaIa && (
              <div className="border-primary/40 bg-primary/5 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3">
                <div className="space-y-1">
                  <p className="text-foreground text-xs font-semibold">
                    Propuesta {propuestaIa.usandoIa ? "con IA" : "automática"} lista:{" "}
                    {propuestaIa.bloques.filter((b) => b.cursoSeccionId).length} bloques de clase
                    asignados
                  </p>
                  {propuestaIa.advertencias.length > 0 && (
                    <p className="text-muted-foreground text-[11px]">
                      {propuestaIa.advertencias.join(" ")}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setPropuestaIa(null)}
                    disabled={crearBloquesLoteMutation.isPending}
                    className="h-8 rounded-lg px-3 text-xs"
                  >
                    Descartar
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void handleGuardarPropuestaIa()}
                    disabled={crearBloquesLoteMutation.isPending}
                    className="h-8 rounded-lg px-3 text-xs font-semibold"
                  >
                    Guardar propuesta en lote
                  </Button>
                </div>
              </div>
            )}

            {/* Barra compacta y limpia de Horas vs Plan */}
            {resumenHoras.length > 0 && (
              <div className="border-border/70 bg-card flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5 shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <HugeiconsIcon icon={Clock01Icon} className="text-primary size-4" />
                    <span className="text-foreground text-xs font-semibold">Horas vs. Plan:</span>
                    <span className="text-muted-foreground text-xs font-medium">
                      {totalesHoras.horario} de {totalesHoras.plan} h planificadas
                    </span>
                  </div>
                  <StatusBadge tone={estaCuadrado ? "success" : "warning"} size="sm">
                    {estaCuadrado
                      ? "Cuadrado 100%"
                      : `${totalesHoras.plan - totalesHoras.horario} h pendientes`}
                  </StatusBadge>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {seccionId && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setBloqueObservacion(null);
                        setModalObservacionesOpen(true);
                      }}
                      className="h-8 gap-1.5 rounded-lg px-3 text-xs font-semibold"
                    >
                      <HugeiconsIcon icon={FileEditIcon} className="size-3.5" />
                      <span>Notas e histórico ({totalObservacionesHorario})</span>
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setModalHorasOpen(true)}
                    className="h-8 gap-1.5 rounded-lg px-3 text-xs font-semibold"
                  >
                    <HugeiconsIcon icon={Clock01Icon} className="size-3.5" />
                    <span>Ver Horas vs. Plan ({resumenHoras.length} asignaturas)</span>
                  </Button>
                </div>
              </div>
            )}

            {/* Modal de Detalle de Horas vs Plan de Estudios */}
            <ModalResumenHoras
              open={modalHorasOpen}
              onOpenChange={setModalHorasOpen}
              resumenHoras={resumenHoras}
              advertencias={advertenciasPlan}
              mensajeVigencia={mensajeVigencia}
            />

            {/* Modal rápido de Histórico de Notas y Observaciones */}
            {seccionId && (
              <Modal
                open={modalObservacionesOpen}
                onOpenChange={(open) => {
                  setModalObservacionesOpen(open);
                  if (!open) setBloqueObservacion(null);
                }}
                title="Histórico de notas y observaciones"
                description="Registre acuerdos, observaciones o motivos de modificación de este horario escolar."
                icon={FileEditIcon}
                size="2xl"
              >
                <HistoricoObservacionesHorario
                  seccionId={seccionId}
                  puedeComentar
                  bloqueSeleccionado={bloqueObservacion}
                  onLimpiarBloque={() => setBloqueObservacion(null)}
                />
              </Modal>
            )}

            {/* Grilla semanal de clases ocupando el 100% del ancho */}
            <section className="w-full min-w-0">
              <GrillaSemanal
                bloques={bloquesHorario}
                bloquesPropuestos={bloquesPropuestos}
                anioAcademico={anioVigente ?? null}
                puedeGestionar={puedeGestionar}
                docenteFiltroNombre={
                  docentesDeLaSeccion.find((d) => d.id === docenteFiltroId)?.nombre
                }
                docenteIdPorCursoSeccion={docenteIdPorCursoSeccion}
                onAsignarCursoASlot={handleAsignarCursoASlot}
                onAbrirNuevoBloque={(d, ini, fin, tipo) => {
                  const horaFinAjustada =
                    ini && fin ? ajustarHoraFinAlHueco(d, ini, fin, bloquesHorario) : fin;
                  dialogs.abrirNuevoBloque(d, ini, horaFinAjustada, tipo, null);
                }}
                onEditarBloque={(b) => dialogs.abrirEditarBloque(b)}
                onEliminarBloque={(b) => dialogs.abrirEliminarBloque(b)}
                onObservarBloque={(b, fechaClase) => {
                  setBloqueObservacion({ ...b, fechaClase: fechaClase ?? null });
                  setModalObservacionesOpen(true);
                }}
                onProponerGrilla={() => dialogs.setProponerModalOpen(true)}
              />
            </section>
          </div>
        )}
      </PageState>

      <HorariosDialogsContainer
        seccionId={seccionId}
        seccionActual={seccionActual}
        seccionesMismoGrado={seccionesMismoGrado}
        cargaItems={cargaItems}
        dialogs={dialogs}
        isLoadingPropuesta={isLoadingPropuesta}
        isLoadingIa={proponerIaMutation.isPending}
        onEjecutarPropuestaGrilla={(hora) => {
          setHoraEntradaGrilla(hora);
          setGrillaPropuestaActiva(true);
        }}
        onEjecutarPropuestaIa={(valores) => void handleProponerIa(valores)}
        onConfirmarEliminacion={handleConfirmarEliminacion}
        isDeleting={deleteBloqueMutation.isPending}
        onMensajeVigencia={(msj) => setMensajeVigencia(msj)}
      />
    </div>
  );
}

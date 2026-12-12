"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft01Icon,
  Award01Icon,
  BookOpen01Icon,
  Calendar03Icon,
  Clock01Icon,
  PencilEdit01Icon,
  PrinterIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AccesoNoPermitido } from "@/components/common/acceso-no-permitido";
import { PageHeader } from "@/components/common/page-header";
import { PageState } from "@/components/common/page-state";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HistorialCriticoModal } from "@/features/personas";
import { esSinPermiso } from "@/lib/sin-permiso";
import { CarnetModal } from "../../credenciales/components/modals/carnet-modal";
import { ReemitirCredencialModal } from "../../credenciales/components/modals/reemitir-credencial-modal";
import type { CredencialResponse } from "../../credenciales/types/credenciales.types";
import {
  EstudianteAcademicoTab,
  EstudianteAsistenciaTab,
  EstudianteConductaTab,
  EstudianteFamiliaTab,
  EstudianteHorarioTab,
  EstudiantePerfilSidebar,
  EstudianteResumenCharts,
} from "../components/detalle";
import { CredentialsModal } from "../components/modals/credentials-modal";
import { EditEstudianteModal } from "../components/modals/edit-estudiante-modal";
import { useEstudianteDetalleQuery } from "../hooks/use-estudiantes";

type TabDetalle = "asistencia" | "academico" | "conducta" | "horario" | "apoderados";

function TabCargando({ texto }: { texto: string }) {
  return (
    <div className="border-border/70 bg-card text-muted-foreground flex items-center justify-center gap-2 rounded-2xl border py-12 text-xs shadow-xs">
      <Spinner className="size-4" />
      <span>{texto}</span>
    </div>
  );
}

interface EstudianteDetalleViewProps {
  estudianteId: string;
}

export function EstudianteDetalleView({ estudianteId }: EstudianteDetalleViewProps) {
  const [tab, setTab] = React.useState<TabDetalle>("asistencia");
  const [editModalOpen, setEditModalOpen] = React.useState(false);
  const [carneModalOpen, setCarneModalOpen] = React.useState(false);
  const [reemitirModalOpen, setReemitirModalOpen] = React.useState(false);
  const [historialModalOpen, setHistorialModalOpen] = React.useState(false);
  const [credentialsModalOpen, setCredentialsModalOpen] = React.useState(false);
  const [reemitidaData, setReemitidaData] = React.useState<{
    nombreCompleto: string;
    codigoSiagie: string;
    codigoCredencial: string;
    pin: string;
  } | null>(null);

  // Carga inicial liviana (perfil + KPIs + conteos)
  const resumen = useEstudianteDetalleQuery(estudianteId, "resumen", true);
  // Cada pestaña consulta su propia vista SQL solo al abrirla
  const asistencia = useEstudianteDetalleQuery(estudianteId, "asistencia", tab === "asistencia");
  const academico = useEstudianteDetalleQuery(estudianteId, "academico", tab === "academico");
  const conducta = useEstudianteDetalleQuery(estudianteId, "conducta", tab === "conducta");
  const horario = useEstudianteDetalleQuery(estudianteId, "horario", tab === "horario");

  if (esSinPermiso(resumen.error)) {
    return <AccesoNoPermitido detalle={resumen.error.message} />;
  }

  const data = resumen.data;
  const estudiante = data?.estudiante;
  const persona = estudiante?.persona;
  const conteos = data?.conteos;
  const matriculaActual = data?.matriculaActual;

  const seccionLabel = matriculaActual
    ? `${matriculaActual.gradoNombre} · Sección "${matriculaActual.seccionNombre}"`
    : null;

  const handleReemitirSuccess = (nuevaCred: CredencialResponse) => {
    if (!estudiante || !persona) return;
    setReemitidaData({
      nombreCompleto: persona.nombreCompleto,
      codigoSiagie: estudiante.codigo,
      codigoCredencial: nuevaCred.codigo,
      pin: nuevaCred.pin ?? "Sin cambios",
    });
    setCredentialsModalOpen(true);
    void resumen.refetch();
  };

  return (
    <div className="animate-in fade-in-50 flex flex-col gap-5 duration-300">
      <PageHeader
        title={persona ? persona.nombreCompleto : "Expediente del estudiante"}
        description="Perfil integral del estudiante: asistencia, libretas, tareas, conducta, horario semanal y apoderados."
        icon={UserIcon}
        breadcrumbs={[
          { label: "Inicio", href: "/admin/dashboard" },
          { label: "Estudiantes", href: "/admin/estudiantes" },
          { label: persona?.nombreCompleto ?? "Expediente" },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm" className="gap-1.5 rounded-xl">
              <Link href="/admin/estudiantes">
                <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
                <span>Volver</span>
              </Link>
            </Button>
            {estudiante ? (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setHistorialModalOpen(true)}
                  className="gap-1.5 rounded-xl"
                >
                  <HugeiconsIcon icon={ShieldCheckIcon} className="size-4" />
                  <span>Bitácora</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setCarneModalOpen(true)}
                  className="gap-1.5 rounded-xl"
                >
                  <HugeiconsIcon icon={PrinterIcon} className="size-4" />
                  <span>Carné</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setEditModalOpen(true)}
                  className="gap-1.5 rounded-xl"
                >
                  <HugeiconsIcon icon={PencilEdit01Icon} className="size-4" />
                  <span>Editar ficha</span>
                </Button>
              </>
            ) : null}
          </div>
        }
      />

      <PageState
        isLoading={resumen.isLoading}
        isError={resumen.isError}
        error={resumen.error}
        onRetry={() => void resumen.refetch()}
        errorTitle="No se pudo cargar el expediente del estudiante"
      >
        {data && estudiante && persona ? (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* Columna izquierda fija: Perfil integral */}
            <div className="lg:col-span-4 xl:col-span-3">
              <EstudiantePerfilSidebar
                data={data}
                onAbrirCarnet={() => setCarneModalOpen(true)}
                onAbrirReemitir={() => setReemitirModalOpen(true)}
              />
            </div>

            {/* Columna derecha: Gráficos + Pestañas independientes */}
            <div className="min-w-0 space-y-5 lg:col-span-8 xl:col-span-9">
              <EstudianteResumenCharts data={data} />

              <Tabs
                value={tab}
                onValueChange={(v) => setTab(v as TabDetalle)}
                className="space-y-4"
              >
                <TabsList
                  variant="line"
                  className="border-border/70 h-auto w-full flex-wrap justify-start gap-1 border-b pb-0"
                >
                  <TabsTrigger value="asistencia" className="gap-1.5 px-3 py-2 text-xs">
                    <HugeiconsIcon icon={Clock01Icon} className="size-3.5" />
                    <span>Asistencia</span>
                    <span className="bg-muted text-muted-foreground rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold">
                      {conteos?.asistencias ?? 0}
                    </span>
                  </TabsTrigger>

                  <TabsTrigger value="academico" className="gap-1.5 px-3 py-2 text-xs">
                    <HugeiconsIcon icon={BookOpen01Icon} className="size-3.5" />
                    <span>Académico</span>
                    <span className="bg-muted text-muted-foreground rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold">
                      {(conteos?.libretas ?? 0) + (conteos?.tareas ?? 0)}
                    </span>
                  </TabsTrigger>

                  <TabsTrigger value="conducta" className="gap-1.5 px-3 py-2 text-xs">
                    <HugeiconsIcon icon={Award01Icon} className="size-3.5" />
                    <span>Conducta</span>
                    <span className="bg-muted text-muted-foreground rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold">
                      {(conteos?.incidencias ?? 0) + (conteos?.observaciones ?? 0)}
                    </span>
                  </TabsTrigger>

                  <TabsTrigger value="horario" className="gap-1.5 px-3 py-2 text-xs">
                    <HugeiconsIcon icon={Calendar03Icon} className="size-3.5" />
                    <span>Horario semanal</span>
                    <span className="bg-muted text-muted-foreground rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold">
                      {conteos?.bloquesHorario ?? 0}
                    </span>
                  </TabsTrigger>

                  <TabsTrigger value="apoderados" className="gap-1.5 px-3 py-2 text-xs">
                    <HugeiconsIcon icon={UserGroupIcon} className="size-3.5" />
                    <span>Apoderados</span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="asistencia">
                  {asistencia.isLoading ? (
                    <TabCargando texto="Cargando historial de asistencia..." />
                  ) : (
                    <EstudianteAsistenciaTab asistencias={asistencia.data?.asistencias ?? []} />
                  )}
                </TabsContent>

                <TabsContent value="academico">
                  {academico.isLoading ? (
                    <TabCargando texto="Cargando libretas, tareas y matrículas..." />
                  ) : (
                    <EstudianteAcademicoTab
                      matriculas={academico.data?.matriculas ?? []}
                      libretas={academico.data?.libretas ?? []}
                      tareas={academico.data?.tareas ?? []}
                    />
                  )}
                </TabsContent>

                <TabsContent value="conducta">
                  {conducta.isLoading ? (
                    <TabCargando texto="Cargando incidencias y observaciones..." />
                  ) : (
                    <EstudianteConductaTab
                      incidencias={conducta.data?.incidencias ?? []}
                      observaciones={conducta.data?.observaciones ?? []}
                    />
                  )}
                </TabsContent>

                <TabsContent value="horario">
                  {horario.isLoading ? (
                    <TabCargando texto="Cargando horario semanal..." />
                  ) : (
                    <EstudianteHorarioTab
                      horario={horario.data?.horario ?? []}
                      seccionLabel={seccionLabel}
                    />
                  )}
                </TabsContent>

                <TabsContent value="apoderados">
                  <EstudianteFamiliaTab
                    estudianteId={estudiante.id}
                    estudianteNombre={persona.nombreCompleto}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        ) : null}
      </PageState>

      {/* Modales integrados */}
      {estudiante && persona ? (
        <>
          <EditEstudianteModal
            estudiante={estudiante}
            open={editModalOpen}
            onOpenChange={setEditModalOpen}
          />

          <CarnetModal
            open={carneModalOpen}
            onOpenChange={setCarneModalOpen}
            personaId={estudiante.personaId}
          />

          <ReemitirCredencialModal
            personaId={estudiante.personaId}
            nombreCompleto={persona.nombreCompleto}
            codigoActual={estudiante.credencial?.codigo}
            open={reemitirModalOpen}
            onOpenChange={setReemitirModalOpen}
            onSuccess={handleReemitirSuccess}
          />

          {reemitidaData ? (
            <CredentialsModal
              open={credentialsModalOpen}
              onOpenChange={setCredentialsModalOpen}
              nombreCompleto={reemitidaData.nombreCompleto}
              codigoSiagie={reemitidaData.codigoSiagie}
              nombreUsuario={estudiante.usuario?.nombreUsuario || reemitidaData.codigoSiagie}
              codigoCredencial={reemitidaData.codigoCredencial}
              pin={reemitidaData.pin}
            />
          ) : null}

          <HistorialCriticoModal
            persona={persona}
            open={historialModalOpen}
            onOpenChange={setHistorialModalOpen}
          />
        </>
      ) : null}
    </div>
  );
}

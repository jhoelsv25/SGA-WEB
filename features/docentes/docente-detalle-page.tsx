"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft01Icon,
  BookOpen01Icon,
  Calendar03Icon,
  Clock01Icon,
  Edit01Icon,
  School01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { PageHeader } from "@/components/common/page-header";
import { PageState } from "@/components/common/page-state";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DocenteHistoricoTab,
  DocenteHorarioTab,
  DocentePerfilHeader,
  DocenteResumenCharts,
  DocenteSeccionesTab,
} from "./components/detalle";
import { EditDocenteModal } from "./components/modals/edit-docente-modal";
import { useDocenteDetalleQuery } from "./hooks/use-docentes";

type TabDetalle = "historico" | "secciones" | "horario";

function TabCargando({ texto }: { texto: string }) {
  return (
    <div className="border-border/70 bg-card text-muted-foreground flex items-center justify-center gap-2 rounded-2xl border py-12 text-xs shadow-xs">
      <Spinner className="size-4" />
      <span>{texto}</span>
    </div>
  );
}

export function DocenteDetallePage({ docenteId }: { docenteId: string }) {
  const [tab, setTab] = React.useState<TabDetalle>("historico");
  const [editOpen, setEditOpen] = React.useState(false);

  // Carga inicial liviana (perfil + métricas + conteos)
  const resumen = useDocenteDetalleQuery(docenteId, "resumen", true);
  // Carga bajo demanda al abrir cada pestaña (evita saturar una sola consulta)
  const historico = useDocenteDetalleQuery(docenteId, "historico", tab === "historico");
  const secciones = useDocenteDetalleQuery(docenteId, "secciones", tab === "secciones");
  const horario = useDocenteDetalleQuery(docenteId, "horario", tab === "horario");

  const data = resumen.data;
  const docente = data?.docente;
  const persona = docente?.persona;
  const conteos = data?.conteos;
  const totalHistorico = (conteos?.notasHorario ?? 0) + (data?.resumenSesiones.total ?? 0);

  return (
    <div className="animate-in fade-in-50 flex flex-col gap-5 duration-300">
      <PageHeader
        title={persona ? persona.nombreCompleto : "Detalle del docente"}
        description="Perfil académico, carga horaria, histórico de notas del horario y seguimiento."
        icon={School01Icon}
        breadcrumbs={[
          { label: "Inicio", href: "/admin/dashboard" },
          { label: "Docentes", href: "/admin/docentes" },
          { label: persona?.nombreCompleto ?? "Detalle" },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm" className="gap-1.5 rounded-xl">
              <Link href="/admin/docentes">
                <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
                <span>Volver</span>
              </Link>
            </Button>
            {docente && (
              <>
                <Button asChild variant="outline" size="sm" className="gap-1.5 rounded-xl">
                  <Link href={`/admin/docentes/${docente.id}/carga`}>
                    <HugeiconsIcon icon={BookOpen01Icon} className="size-4" />
                    <span>Carga académica</span>
                  </Link>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setEditOpen(true)}
                  className="gap-1.5 rounded-xl"
                >
                  <HugeiconsIcon icon={Edit01Icon} className="size-4" />
                  <span>Editar ficha</span>
                </Button>
              </>
            )}
          </div>
        }
      />

      <PageState
        isLoading={resumen.isLoading}
        isError={resumen.isError}
        error={resumen.error}
        onRetry={() => void resumen.refetch()}
        errorTitle="No se pudo cargar el perfil del docente"
      >
        {data && docente && (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* Columna lateral fija: perfil + métricas 2x2 + ficha personal y laboral */}
            <div className="lg:col-span-4 xl:col-span-3">
              <DocentePerfilHeader data={data} />
            </div>

            {/* Columna principal: gráficos llamativos + pestañas con carga independiente bajo demanda */}
            <div className="min-w-0 space-y-5 lg:col-span-8 xl:col-span-9">
              <DocenteResumenCharts data={data} />

              <Tabs
                value={tab}
                onValueChange={(v) => setTab(v as TabDetalle)}
                className="space-y-4"
              >
                <TabsList className="bg-muted/60 border-border/60 inline-flex h-auto flex-wrap gap-1 rounded-xl border p-1">
                  <TabsTrigger
                    value="historico"
                    className="gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
                  >
                    <HugeiconsIcon icon={Clock01Icon} className="size-3.5" />
                    <span>Histórico y notas ({totalHistorico})</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="secciones"
                    className="gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
                  >
                    <HugeiconsIcon icon={BookOpen01Icon} className="size-3.5" />
                    <span>Secciones y carga ({conteos?.cursos ?? 0})</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="horario"
                    className="gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
                  >
                    <HugeiconsIcon icon={Calendar03Icon} className="size-3.5" />
                    <span>Horario semanal ({conteos?.bloquesHorario ?? 0})</span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="historico" className="mt-0">
                  {historico.isLoading ? (
                    <TabCargando texto="Cargando histórico y notas del horario..." />
                  ) : (
                    <DocenteHistoricoTab
                      ultimasSesiones={historico.data?.ultimasSesiones ?? []}
                      ultimasObservaciones={historico.data?.ultimasObservaciones ?? []}
                      observacionesHorario={historico.data?.observacionesHorario ?? []}
                    />
                  )}
                </TabsContent>

                <TabsContent value="secciones" className="mt-0">
                  {secciones.isLoading ? (
                    <TabCargando texto="Cargando secciones y carga académica..." />
                  ) : (
                    <DocenteSeccionesTab
                      cargaActual={secciones.data?.cargaActual ?? []}
                      tutorias={secciones.data?.tutorias ?? []}
                    />
                  )}
                </TabsContent>

                <TabsContent value="horario" className="mt-0">
                  {horario.isLoading ? (
                    <TabCargando texto="Cargando horario semanal..." />
                  ) : (
                    <DocenteHorarioTab horarioSemanal={horario.data?.horarioSemanal ?? []} />
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        )}
      </PageState>

      {docente && <EditDocenteModal open={editOpen} onOpenChange={setEditOpen} docente={docente} />}
    </div>
  );
}

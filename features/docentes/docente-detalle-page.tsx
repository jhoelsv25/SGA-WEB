"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft01Icon,
  BookOpen01Icon,
  Calendar03Icon,
  ClipboardIcon,
  Clock01Icon,
  Edit01Icon,
  FileEditIcon,
  School01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { PageHeader } from "@/components/common/page-header";
import { PageState } from "@/components/common/page-state";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSession } from "@/features/auth";
import {
  DocenteHorarioTab,
  DocenteNotasHorarioTab,
  DocenteObservacionesAulaTab,
  DocentePerfilHeader,
  DocenteResumenCharts,
  DocenteSeccionesTab,
  DocenteSesionesTab,
} from "./components/detalle";
import { EditDocenteModal } from "./components/modals/edit-docente-modal";
import { useDocenteDetalleQuery } from "./hooks/use-docentes";

type TabDetalle = "sesiones" | "notas" | "observaciones" | "secciones" | "horario";

function TabCargando({ texto }: { texto: string }) {
  return (
    <div className="border-border/70 bg-card text-muted-foreground flex items-center justify-center gap-2 rounded-2xl border py-12 text-xs shadow-xs">
      <Spinner className="size-4" />
      <span>{texto}</span>
    </div>
  );
}

const ROLES_EDITAR_DOCENTE = new Set(["administrador", "director", "subdirector"]);

export function DocenteDetallePage({ docenteId }: { docenteId: string }) {
  const { data: session } = useSession();
  const user = session?.user;
  const [tab, setTab] = React.useState<TabDetalle>("sesiones");
  const [editOpen, setEditOpen] = React.useState(false);

  // Carga inicial liviana (perfil + métricas + conteos para los badges de pestaña)
  const resumen = useDocenteDetalleQuery(docenteId, "resumen", true);
  // Cada pestaña dispara su propia consulta independiente solo cuando se abre
  const sesiones = useDocenteDetalleQuery(docenteId, "sesiones", tab === "sesiones");
  const notas = useDocenteDetalleQuery(docenteId, "notas", tab === "notas");
  const observaciones = useDocenteDetalleQuery(docenteId, "observaciones", tab === "observaciones");
  const secciones = useDocenteDetalleQuery(docenteId, "secciones", tab === "secciones");
  const horario = useDocenteDetalleQuery(docenteId, "horario", tab === "horario");

  const data = resumen.data;
  const docente = data?.docente;
  const persona = docente?.persona;
  const conteos = data?.conteos;
  const totalSesiones = data?.resumenSesiones.total ?? 0;
  const totalNotas = conteos?.notasHorario ?? 0;
  const totalObsAula = conteos?.observacionesAula ?? 0;

  const rolActual = (user?.activeRoleName ?? user?.roles?.[0] ?? "").trim().toLowerCase();
  const esAdminODirectivo = ROLES_EDITAR_DOCENTE.has(rolActual);
  const esPropioDocente = Boolean(
    user?.id && docente?.usuario?.id && user.id === docente.usuario.id,
  );
  const puedeEditarFicha = esAdminODirectivo || esPropioDocente;

  return (
    <div className="animate-in fade-in-50 flex flex-col gap-5 duration-300">
      <PageHeader
        title={persona ? persona.nombreCompleto : "Detalle del docente"}
        description="Perfil académico, carga horaria, sesiones dictadas, notas del horario y observaciones."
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
            {docente ? (
              <>
                <Button asChild variant="outline" size="sm" className="gap-1.5 rounded-xl">
                  <Link href={`/admin/docentes/${docente.id}/carga`}>
                    <HugeiconsIcon icon={BookOpen01Icon} className="size-4" />
                    <span>Carga académica</span>
                  </Link>
                </Button>
                {puedeEditarFicha ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setEditOpen(true)}
                    className="gap-1.5 rounded-xl"
                  >
                    <HugeiconsIcon icon={Edit01Icon} className="size-4" />
                    <span>Editar ficha</span>
                  </Button>
                ) : null}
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
        errorTitle="No se pudo cargar el perfil del docente"
      >
        {data && docente ? (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* Columna lateral fija: perfil + métricas 2x2 + ficha completa */}
            <div className="lg:col-span-4 xl:col-span-3">
              <DocentePerfilHeader data={data} />
            </div>

            {/* Columna principal: gráficos + 5 pestañas independientes con carga bajo demanda */}
            <div className="min-w-0 space-y-5 lg:col-span-8 xl:col-span-9">
              <DocenteResumenCharts data={data} />

              <Tabs
                value={tab}
                onValueChange={(v) => setTab(v as TabDetalle)}
                className="space-y-4"
              >
                <TabsList
                  variant="line"
                  className="border-border/70 flex h-auto w-full flex-wrap justify-start gap-1 border-b bg-transparent p-0"
                >
                  <TabsTrigger
                    value="sesiones"
                    className="text-muted-foreground hover:text-foreground data-active:text-primary after:bg-primary flex-none gap-2 rounded-none px-3.5 py-2.5 text-xs font-semibold after:bottom-0 after:h-0.5"
                  >
                    <HugeiconsIcon icon={Clock01Icon} className="size-4" />
                    <span>Sesiones</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        tab === "sesiones"
                          ? "bg-primary/12 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {totalSesiones}
                    </span>
                  </TabsTrigger>

                  <TabsTrigger
                    value="notas"
                    className="text-muted-foreground hover:text-foreground data-active:text-primary after:bg-primary flex-none gap-2 rounded-none px-3.5 py-2.5 text-xs font-semibold after:bottom-0 after:h-0.5"
                  >
                    <HugeiconsIcon icon={FileEditIcon} className="size-4" />
                    <span>Notas del horario</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        tab === "notas"
                          ? "bg-primary/12 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {totalNotas}
                    </span>
                  </TabsTrigger>

                  <TabsTrigger
                    value="observaciones"
                    className="text-muted-foreground hover:text-foreground data-active:text-primary after:bg-primary flex-none gap-2 rounded-none px-3.5 py-2.5 text-xs font-semibold after:bottom-0 after:h-0.5"
                  >
                    <HugeiconsIcon icon={ClipboardIcon} className="size-4" />
                    <span>Observaciones</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        tab === "observaciones"
                          ? "bg-primary/12 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {totalObsAula}
                    </span>
                  </TabsTrigger>

                  <TabsTrigger
                    value="secciones"
                    className="text-muted-foreground hover:text-foreground data-active:text-primary after:bg-primary flex-none gap-2 rounded-none px-3.5 py-2.5 text-xs font-semibold after:bottom-0 after:h-0.5"
                  >
                    <HugeiconsIcon icon={BookOpen01Icon} className="size-4" />
                    <span>Secciones y carga</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        tab === "secciones"
                          ? "bg-primary/12 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {conteos?.cursos ?? 0}
                    </span>
                  </TabsTrigger>

                  <TabsTrigger
                    value="horario"
                    title={`${conteos?.bloquesHorario ?? 0} bloques (${conteos?.horasPlan ?? 0} horas pedagógicas semanales)`}
                    className="text-muted-foreground hover:text-foreground data-active:text-primary after:bg-primary flex-none gap-2 rounded-none px-3.5 py-2.5 text-xs font-semibold after:bottom-0 after:h-0.5"
                  >
                    <HugeiconsIcon icon={Calendar03Icon} className="size-4" />
                    <span>Horario semanal</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        tab === "horario"
                          ? "bg-primary/12 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {conteos?.horasPlan ?? 0} h
                    </span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="sesiones" className="mt-0">
                  {sesiones.isLoading ? (
                    <TabCargando texto="Cargando sesiones de clase..." />
                  ) : (
                    <DocenteSesionesTab ultimasSesiones={sesiones.data?.ultimasSesiones ?? []} />
                  )}
                </TabsContent>

                <TabsContent value="notas" className="mt-0">
                  {notas.isLoading ? (
                    <TabCargando texto="Cargando notas del horario..." />
                  ) : (
                    <DocenteNotasHorarioTab
                      observacionesHorario={notas.data?.observacionesHorario ?? []}
                    />
                  )}
                </TabsContent>

                <TabsContent value="observaciones" className="mt-0">
                  {observaciones.isLoading ? (
                    <TabCargando texto="Cargando observaciones de aula..." />
                  ) : (
                    <DocenteObservacionesAulaTab
                      ultimasObservaciones={observaciones.data?.ultimasObservaciones ?? []}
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
        ) : null}
      </PageState>

      {docente && puedeEditarFicha ? (
        <EditDocenteModal
          open={editOpen}
          onOpenChange={setEditOpen}
          docente={docente}
          puedeEditarLaboral={esAdminODirectivo}
        />
      ) : null}
    </div>
  );
}

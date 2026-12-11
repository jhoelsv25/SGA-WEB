"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft01Icon,
  BookOpen01Icon,
  Edit01Icon,
  School01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { PageHeader } from "@/components/common/page-header";
import { PageState } from "@/components/common/page-state";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DocenteDatosTab,
  DocenteHistoricoTab,
  DocenteHorarioTab,
  DocentePerfilHeader,
  DocenteSeccionesTab,
} from "./components/detalle";
import { EditDocenteModal } from "./components/modals/edit-docente-modal";
import { useDocenteDetalleQuery } from "./hooks/use-docentes";

export function DocenteDetallePage({ docenteId }: { docenteId: string }) {
  const { data, isLoading, isError, error, refetch } = useDocenteDetalleQuery(docenteId);
  const [editOpen, setEditOpen] = React.useState(false);

  const docente = data?.docente;
  const persona = docente?.persona;

  return (
    <div className="animate-in fade-in-50 flex flex-col gap-6 duration-300">
      <PageHeader
        title={persona ? persona.nombreCompleto : "Detalle del docente"}
        description="Perfil integral: datos personales y laborales, secciones asignadas, horario semanal e histórico."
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
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => void refetch()}
        errorTitle="No se pudo cargar el perfil del docente"
      >
        {data && docente && (
          <div className="space-y-6">
            <DocentePerfilHeader data={data} />

            <Tabs defaultValue="secciones" className="space-y-4">
              <TabsList className="flex flex-wrap">
                <TabsTrigger value="secciones">
                  Secciones y carga ({data.cargaActual.length})
                </TabsTrigger>
                <TabsTrigger value="horario">
                  Horario semanal ({data.horarioSemanal.length})
                </TabsTrigger>
                <TabsTrigger value="historico">
                  Histórico ({data.ultimasSesiones.length})
                </TabsTrigger>
                <TabsTrigger value="datos">Datos personales y ficha</TabsTrigger>
              </TabsList>

              <TabsContent value="secciones">
                <DocenteSeccionesTab cargaActual={data.cargaActual} tutorias={data.tutorias} />
              </TabsContent>

              <TabsContent value="horario">
                <DocenteHorarioTab horarioSemanal={data.horarioSemanal} />
              </TabsContent>

              <TabsContent value="historico">
                <DocenteHistoricoTab
                  ultimasSesiones={data.ultimasSesiones}
                  ultimasObservaciones={data.ultimasObservaciones}
                />
              </TabsContent>

              <TabsContent value="datos">
                <DocenteDatosTab docente={docente} />
              </TabsContent>
            </Tabs>
          </div>
        )}
      </PageState>

      {docente && <EditDocenteModal open={editOpen} onOpenChange={setEditOpen} docente={docente} />}
    </div>
  );
}

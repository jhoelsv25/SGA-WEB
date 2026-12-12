"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Award01Icon,
  Calendar03Icon,
  ChartBarLineIcon,
  Upload01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SelectOption } from "@/components/common/select";
import { useAnioLectivo } from "@/features/anio-escolar/anio-lectivo-context";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { ETIQUETA_ALCANCE, OPCIONES_ALCANCE } from "./constants";
import { PanelProgramarLibretas } from "./components/panel-programar-libretas";
import { PanelSeguimientoLibretas } from "./components/panel-seguimiento-libretas";
import { PanelSubirLibretas } from "./components/panel-subir-libretas";
import { ModalProgramarLibretas } from "./components/modals";
import {
  useAlcancesLibretasQuery,
  useCambiarAlcanceLibretasMutation,
  useContextoLibretasQuery,
} from "./hooks";
import type { AlcanceLibreta, ContextoLibretas, PeriodoLibreta } from "./types";

const PESTANAS = ["programar", "subir", "seguimiento", "alcance"] as const;
type PestanaLibreta = (typeof PESTANAS)[number];

function pestanaPermitida(valor: string, datos: ContextoLibretas): PestanaLibreta | null {
  if (!PESTANAS.includes(valor as PestanaLibreta)) return null;
  if (valor === "programar" && !datos.puedeProgramar) return null;
  if (valor === "alcance" && !datos.esAdministrador) return null;
  return valor as PestanaLibreta;
}

export function LibretasPage() {
  const { anio } = useAnioLectivo();
  return <LibretasDelAnio key={anio?.id ?? "sin-anio"} />;
}

function LibretasDelAnio() {
  const contexto = useContextoLibretasQuery();
  const datos = contexto.data;
  const { getParam, setParam } = useUrlFilters({ resetPageOnFilter: false });
  const alcances = useAlcancesLibretasQuery(Boolean(datos?.esAdministrador));
  const cambiarAlcance = useCambiarAlcanceLibretasMutation();
  const [modalAbierto, setModalAbierto] = useState(false);
  const [periodoModal, setPeriodoModal] = useState<PeriodoLibreta | undefined>();

  function abrirProgramar(periodo?: PeriodoLibreta) {
    setPeriodoModal(periodo);
    setModalAbierto(true);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Libretas del SIAGIE"
        description="Configura fechas límite por periodo, sube las boletas en PDF por sección y controla el avance de publicación."
        icon={Award01Icon}
        breadcrumbs={[
          { label: "Inicio", href: "/admin/dashboard" },
          { label: "Libretas del SIAGIE" },
        ]}
      />

      {contexto.isLoading ? <Skeleton className="h-40 w-full" /> : null}
      {contexto.isError ? (
        <EmptyState
          title="No se pudo cargar las libretas"
          description="Revisa el año lectivo de trabajo e inténtalo de nuevo."
          icon={Award01Icon}
        />
      ) : null}

      {datos ? (
        <Tabs
          value={
            pestanaPermitida(getParam("tab"), datos) ??
            (datos.puedeProgramar ? "programar" : "subir")
          }
          onValueChange={(valor) => setParam("tab", valor)}
        >
          <TabsList
            variant="line"
            className="border-border/70 flex h-auto w-full flex-wrap justify-start gap-1 border-b bg-transparent p-0"
          >
            {datos.puedeProgramar ? (
              <TabsTrigger
                value="programar"
                className="text-muted-foreground hover:text-foreground data-active:text-primary after:bg-primary flex-none gap-2 rounded-none px-4 py-2.5 text-xs font-semibold after:bottom-0 after:h-0.5"
              >
                <HugeiconsIcon icon={Calendar03Icon} className="size-4" />
                <span>Fechas límite</span>
                <span className="bg-muted text-muted-foreground rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums">
                  {datos.periodos.filter((p) => p.programada).length}/{datos.periodos.length}
                </span>
              </TabsTrigger>
            ) : null}
            <TabsTrigger
              value="subir"
              className="text-muted-foreground hover:text-foreground data-active:text-primary after:bg-primary flex-none gap-2 rounded-none px-4 py-2.5 text-xs font-semibold after:bottom-0 after:h-0.5"
            >
              <HugeiconsIcon icon={Upload01Icon} className="size-4" />
              <span>Subir libretas PDF</span>
            </TabsTrigger>
            <TabsTrigger
              value="seguimiento"
              className="text-muted-foreground hover:text-foreground data-active:text-primary after:bg-primary flex-none gap-2 rounded-none px-4 py-2.5 text-xs font-semibold after:bottom-0 after:h-0.5"
            >
              <HugeiconsIcon icon={ChartBarLineIcon} className="size-4" />
              <span>Avance por sección</span>
            </TabsTrigger>
            {datos.esAdministrador ? (
              <TabsTrigger
                value="alcance"
                className="text-muted-foreground hover:text-foreground data-active:text-primary after:bg-primary flex-none gap-2 rounded-none px-4 py-2.5 text-xs font-semibold after:bottom-0 after:h-0.5"
              >
                <HugeiconsIcon icon={UserGroupIcon} className="size-4" />
                <span>Permisos de carga</span>
              </TabsTrigger>
            ) : null}
          </TabsList>

          {datos.puedeProgramar ? (
            <TabsContent value="programar" className="pt-4">
              <PanelProgramarLibretas periodos={datos.periodos} onProgramar={abrirProgramar} />
            </TabsContent>
          ) : null}

          <TabsContent value="subir" className="pt-4">
            <PanelSubirLibretas contexto={datos} onProgramar={abrirProgramar} />
          </TabsContent>

          <TabsContent value="seguimiento" className="pt-4">
            <PanelSeguimientoLibretas contexto={datos} puedeHistorial={datos.puedeProgramar} />
          </TabsContent>

          {datos.esAdministrador ? (
            <TabsContent value="alcance" className="space-y-3 pt-4">
              <p className="text-muted-foreground text-sm">
                Define si el docente sube las libretas de su tutoría, de las secciones donde dicta o
                de todo el colegio.
              </p>
              {alcances.isLoading ? <Skeleton className="h-24 w-full" /> : null}
              <ul className="space-y-3">
                {alcances.data?.map((fila) => (
                  <li
                    key={fila.rolId}
                    className="grid items-end gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_16rem]"
                  >
                    <div>
                      <p className="text-sm font-semibold">{fila.rolNombre}</p>
                      <p className="text-muted-foreground text-xs">
                        Alcance actual: {ETIQUETA_ALCANCE[fila.alcance]}
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">Alcance</Label>
                      <SelectOption
                        options={OPCIONES_ALCANCE}
                        value={fila.alcance}
                        disabled={cambiarAlcance.isPending}
                        onSelect={(valor) =>
                          cambiarAlcance.mutate({
                            rolId: fila.rolId,
                            alcance: valor as AlcanceLibreta,
                          })
                        }
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </TabsContent>
          ) : null}
        </Tabs>
      ) : null}

      {datos ? (
        <ModalProgramarLibretas
          open={modalAbierto}
          onOpenChange={setModalAbierto}
          periodos={datos.periodos.filter((periodo) => !periodo.programada)}
          periodo={periodoModal}
        />
      ) : null}
    </div>
  );
}

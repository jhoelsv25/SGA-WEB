"use client";

import * as React from "react";
import { Award01Icon, CheckmarkCircle02Icon, Clock01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { SelectOption } from "@/components/common/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ModalVisorLibreta } from "./components/modals";
import { TarjetaMiLibreta } from "./components/tarjeta-mi-libreta";
import { tituloBimestre } from "./constants";
import { useMisLibretasQuery } from "./hooks";

export function MisLibretasPage() {
  const consulta = useMisLibretasQuery();
  const [libretaSeleccionada, setLibretaSeleccionada] = React.useState<{
    id: string;
    bimestre: string;
    estudianteNombre?: string;
  } | null>(null);
  const libretas = React.useMemo(() => consulta.data?.libretas ?? [], [consulta.data?.libretas]);
  const [estudianteFiltro, setEstudianteFiltro] = React.useState<string>("");

  const estudiantesUnicos = React.useMemo(
    () => Array.from(new Set(libretas.map((l) => l.estudianteNombre).filter(Boolean) as string[])),
    [libretas],
  );

  const estudianteActivo =
    estudianteFiltro && estudiantesUnicos.includes(estudianteFiltro) ? estudianteFiltro : "";

  const libretasFiltradas = React.useMemo(() => {
    if (!estudianteActivo) return libretas;
    return libretas.filter((l) => l.estudianteNombre === estudianteActivo);
  }, [libretas, estudianteActivo]);

  const totalDisponibles = libretasFiltradas.filter((l) => l.disponible).length;
  const totalPendientes = libretasFiltradas.length - totalDisponibles;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mis libretas"
        description="Consulta, imprime o descarga las boletas oficiales del SIAGIE publicadas por el colegio."
        icon={Award01Icon}
        breadcrumbs={[{ label: "Inicio", href: "/admin/dashboard" }, { label: "Mis libretas" }]}
      />

      {!consulta.isLoading && !consulta.isError && libretas.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-3.5" />
              {totalDisponibles} {totalDisponibles === 1 ? "disponible" : "disponibles"}
            </span>
            {totalPendientes > 0 ? (
              <span className="bg-muted text-muted-foreground inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
                <HugeiconsIcon icon={Clock01Icon} className="size-3.5" />
                {totalPendientes} {totalPendientes === 1 ? "pendiente" : "pendientes"}
              </span>
            ) : null}
          </div>

          {estudiantesUnicos.length > 1 ? (
            <div className="w-full max-w-72">
              <SelectOption
                options={[
                  { value: "", label: "Todos los estudiantes" },
                  ...estudiantesUnicos.map((nombre) => ({
                    value: nombre,
                    label: nombre,
                  })),
                ]}
                value={estudianteActivo}
                onSelect={setEstudianteFiltro}
                placeholder="Filtrar por estudiante..."
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {consulta.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-52 w-full rounded-2xl" />
          <Skeleton className="h-52 w-full rounded-2xl" />
        </div>
      ) : null}

      {consulta.isError ? (
        <EmptyState
          title="No se pudieron cargar tus libretas"
          description="Inténtalo de nuevo en unos minutos."
          icon={Award01Icon}
        />
      ) : null}

      {!consulta.isLoading && !consulta.isError && libretasFiltradas.length === 0 ? (
        <EmptyState
          title="Aún no hay libretas"
          description="Cuando el colegio publique un bimestre, aparecerá aquí."
          icon={Award01Icon}
        />
      ) : null}

      {libretasFiltradas.length > 0 ? (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {libretasFiltradas.map((libreta) => (
            <TarjetaMiLibreta
              key={libreta.id}
              libreta={libreta}
              onVer={(item) =>
                setLibretaSeleccionada({
                  id: item.id,
                  bimestre: tituloBimestre(item.bimestre),
                  estudianteNombre: item.estudianteNombre,
                })
              }
            />
          ))}
        </ul>
      ) : null}

      <ModalVisorLibreta
        open={Boolean(libretaSeleccionada)}
        onOpenChange={(open) => !open && setLibretaSeleccionada(null)}
        libreta={libretaSeleccionada}
      />
    </div>
  );
}

"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { DataTable } from "@/components/common/data-table";
import { Input } from "@/components/ui/input";
import { useEstudiantesAula } from "../../hooks";
import type { EstudianteAula } from "../../types";
import { FichaEstudianteDocenteModal } from "../modals/ficha-estudiante-docente-modal";
import { crearColumnasEstudiantes } from "./estudiantes";

export function EstudiantesTab({ cursoSeccionId }: { cursoSeccionId: string }) {
  const [busqueda, setBusqueda] = React.useState("");
  const [fichaActiva, setFichaActiva] = React.useState<EstudianteAula | null>(null);
  const { data, isLoading, isError, refetch } = useEstudiantesAula(cursoSeccionId);

  const filtrados = React.useMemo(() => {
    const lista = data?.estudiantes ?? [];
    const q = busqueda.trim().toLowerCase();
    if (!q) return lista;
    return lista.filter(
      (est) =>
        est.nombreCompleto.toLowerCase().includes(q) ||
        est.codigo.toLowerCase().includes(q) ||
        est.numeroDocumento.toLowerCase().includes(q) ||
        (est.apoderadoPrincipal?.nombreCompleto.toLowerCase().includes(q) ?? false),
    );
  }, [data?.estudiantes, busqueda]);

  const columns = React.useMemo(
    () =>
      crearColumnasEstudiantes<EstudianteAula>({
        mostrarEstado: true,
        onVerFicha: setFichaActiva,
      }),
    [],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="bg-primary/10 text-primary flex size-9 items-center justify-center rounded-xl">
            <HugeiconsIcon icon={UserGroupIcon} size={18} />
          </div>
          <div>
            <h2 className="text-foreground text-sm font-semibold sm:text-base">
              Estudiantes{data ? ` de ${data.seccionNombre}` : ""}
            </h2>
            {data && (
              <p className="text-muted-foreground text-xs">
                {data.total}{" "}
                {data.total === 1 ? "estudiante matriculado" : "estudiantes matriculados"}
              </p>
            )}
          </div>
        </div>

        {(data?.total ?? 0) > 0 && (
          <div className="relative w-full sm:w-72">
            <HugeiconsIcon
              icon={Search01Icon}
              size={15}
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
            />
            <Input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre, código o DNI..."
              className="h-9 pl-9 text-sm"
            />
          </div>
        )}
      </div>

      <DataTable
        columns={columns}
        data={filtrados}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => void refetch()}
        pagination
        caption="Estudiantes matriculados en el aula"
        emptyState={{
          title: busqueda ? "Sin coincidencias" : "No hay estudiantes matriculados",
          description: busqueda
            ? `No se encontraron estudiantes que coincidan con "${busqueda}".`
            : "Esta sección aún no tiene estudiantes con matrícula activa.",
        }}
      />

      <FichaEstudianteDocenteModal
        estudiante={fichaActiva}
        seccionNombre={data?.seccionNombre}
        cursos={
          data ? [{ cursoSeccionId: data.cursoSeccionId, cursoNombre: data.cursoNombre }] : []
        }
        onOpenChange={(abierto) => {
          if (!abierto) setFichaActiva(null);
        }}
      />
    </div>
  );
}

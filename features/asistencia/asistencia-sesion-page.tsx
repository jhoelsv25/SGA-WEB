"use client";

import * as React from "react";
import Link from "next/link";
import { UserGroupIcon } from "@hugeicons/core-free-icons";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { PageState } from "@/components/common/page-state";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/auth";
import { rutaLlamarLista } from "@/features/sesiones/consts";
import { useMiJornadaHoy } from "@/features/sesiones/hooks";
import { ListaAsistenciaSesion } from "./components";
import { useGuardarAsistencia, useListaSesion } from "./hooks";
import type {
  EstadoAsistencia,
  EstadoMarcableDocente,
  ListaAsistenciaSesion as Lista,
} from "./types";

interface AsistenciaSesionPageProps {
  sesionId?: string;
}

function estadosIniciales(lista: Lista): Record<string, EstadoAsistencia> {
  return Object.fromEntries(lista.estudiantes.map((e) => [e.matriculaId, e.estado]));
}

const CONTADORES = [
  { estado: "presente", texto: "Presentes", color: "bg-emerald-600 text-white" },
  { estado: "tardanza", texto: "Tardanzas", color: "bg-amber-400 text-amber-950" },
  { estado: "falta", texto: "Faltas", color: "bg-red-600 text-white" },
  { estado: "falta_justificada", texto: "Justificadas", color: "bg-sky-500 text-white" },
] as const;

function ResumenLista({ estados }: { estados: Record<string, EstadoAsistencia> }) {
  const valores = Object.values(estados);
  return (
    <ul className="flex flex-wrap gap-2" aria-live="polite">
      {CONTADORES.map(({ estado, texto, color }) => {
        const cuantos = valores.filter((v) => v === estado).length;
        if (estado === "falta_justificada" && cuantos === 0) return null;
        return (
          <li key={estado} className={`rounded-full px-3 py-1 text-xs font-semibold ${color}`}>
            {cuantos} {texto}
          </li>
        );
      })}
    </ul>
  );
}

function FormularioSesion({ lista }: { lista: Lista }) {
  const guardar = useGuardarAsistencia(lista.sesionId);
  const [estados, setEstados] = React.useState<Record<string, EstadoAsistencia>>(() =>
    estadosIniciales(lista),
  );

  const cambiar = (matriculaId: string, estado: EstadoMarcableDocente) =>
    setEstados((previo) => ({ ...previo, [matriculaId]: estado }));

  const todosPresentes = () =>
    setEstados((previo) =>
      Object.fromEntries(
        Object.entries(previo).map(([id, estado]) => [
          id,
          // La falta justificada la registra Secretaría o el tutor: no se toca
          estado === "falta_justificada" ? estado : "presente",
        ]),
      ),
    );

  const enviar = () => {
    const excepciones = Object.entries(estados)
      .filter(([, estado]) => estado === "tardanza" || estado === "falta")
      .map(([matriculaId, estado]) => ({
        matriculaId,
        estado: estado as EstadoMarcableDocente,
      }));
    guardar.mutate(excepciones);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {lista.editable && (
          <Button
            type="button"
            variant="outline"
            onClick={todosPresentes}
            className="min-h-10 border-emerald-600 text-emerald-700 dark:text-emerald-300"
          >
            Marcar todos presentes
          </Button>
        )}
        <ResumenLista estados={estados} />
        {!lista.editable && (
          <p role="status" className="text-warning-text text-sm font-medium">
            La asistencia de esta sesión ya no se puede modificar.
          </p>
        )}
      </div>
      <ListaAsistenciaSesion
        estudiantes={lista.estudiantes}
        estados={estados}
        editable={lista.editable}
        onCambiar={cambiar}
      />
      {lista.editable && (
        <div className="bg-background/95 sticky bottom-0 flex justify-end border-t py-3">
          <Button
            type="button"
            onClick={enviar}
            disabled={guardar.isPending}
            className="min-h-10 gap-2"
          >
            {guardar.isPending && <Spinner className="size-4" />}
            Guardar lista
          </Button>
        </div>
      )}
    </div>
  );
}

function ClasesDeHoy() {
  const { data: sesion } = useSession();
  const { data } = useMiJornadaHoy(sesion?.user.activeRoleName === "Docente");
  const iniciadas = (data?.sesiones ?? []).filter((s) =>
    ["en_curso", "cumplida", "parcial"].includes(s.estado),
  );
  return (
    <EmptyState
      title={iniciadas.length ? "¿De qué clase?" : "Todavía no inició ninguna clase hoy"}
      description="Pulse «Mi clase», arriba, e inicie su clase: la lista se abre sola."
      icon={UserGroupIcon}
      action={
        <div className="flex flex-wrap justify-center gap-2">
          {iniciadas.map((s) => (
            <Button key={s.id} asChild size="sm">
              <Link href={rutaLlamarLista(s.id)}>
                {s.horaInicio} · {s.cursoNombre} · {s.seccionNombre}
              </Link>
            </Button>
          ))}
          <Button asChild size="sm" variant="outline">
            <Link href="/admin/mis-sesiones">Ir a Mis sesiones</Link>
          </Button>
        </div>
      }
    />
  );
}

export function AsistenciaSesionPage({ sesionId }: AsistenciaSesionPageProps) {
  const { data, dataUpdatedAt, isLoading, isError, error, refetch } = useListaSesion(sesionId);

  return (
    <div className="animate-in fade-in-50 flex flex-col gap-6 duration-300">
      <PageHeader
        title="Asistencia"
        description={
          data
            ? `${data.cursoNombre} · ${data.seccionNombre} · ${data.fecha.slice(0, 10).split("-").reverse().join("/")}. Todos empiezan presentes; marque solo tardanzas y faltas.`
            : "Tome la asistencia de su sesión de clase."
        }
        icon={UserGroupIcon}
        breadcrumbs={[{ label: "Inicio", href: "/admin/dashboard" }, { label: "Asistencia" }]}
      />

      {!sesionId ? (
        <ClasesDeHoy />
      ) : (
        <PageState
          isLoading={isLoading}
          isError={isError}
          error={error}
          onRetry={() => void refetch()}
          errorTitle="No se pudo abrir la asistencia"
        >
          {data && <FormularioSesion key={dataUpdatedAt} lista={data} />}
        </PageState>
      )}
    </div>
  );
}

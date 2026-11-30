"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Cancel01Icon,
  CheckmarkCircle02Icon,
  InboxIcon,
  Key01Icon,
  RefreshIcon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/common/status-badge";
import { Spinner } from "@/components/common/spinner";
import { formatDate } from "@/lib/formatters/date";
import type { EstadoSolicitudAcceso, SolicitudAcceso, TipoSolicitudAcceso } from "../types";
import { useResolverSolicitudAcceso, useSolicitudesAcceso } from "../hooks";

const ETIQUETA_TIPO: Record<TipoSolicitudAcceso, string> = {
  restablecer_contrasena: "Restablecer contraseña",
  desbloqueo_pin: "Desbloqueo de PIN",
  nuevo_carne: "Reemisión de carné",
  codigo_biometrico: "Código biométrico",
};

const TONE_ESTADO: Record<EstadoSolicitudAcceso, "warning" | "success" | "danger"> = {
  pendiente: "warning",
  atendida: "success",
  rechazada: "danger",
};

const ETIQUETA_ESTADO: Record<EstadoSolicitudAcceso, string> = {
  pendiente: "Pendiente",
  atendida: "Atendida",
  rechazada: "Rechazada",
};

const FILTROS_ESTADO: Array<{ value: "todas" | EstadoSolicitudAcceso; label: string }> = [
  { value: "pendiente", label: "Pendientes" },
  { value: "atendida", label: "Atendidas" },
  { value: "rechazada", label: "Rechazadas" },
  { value: "todas", label: "Todas" },
];

export function BandejaSolicitudes({
  onAtenderPersona,
}: {
  onAtenderPersona: (personaId: string) => void;
}) {
  const [filtroEstado, setFiltroEstado] = React.useState<"todas" | EstadoSolicitudAcceso>(
    "pendiente",
  );
  const {
    data: solicitudes = [],
    isLoading,
    isFetching,
    refetch,
  } = useSolicitudesAcceso(filtroEstado === "todas" ? undefined : { estado: filtroEstado });
  const resolver = useResolverSolicitudAcceso();

  const handleResolver = (sol: SolicitudAcceso, estado: "atendida" | "rechazada") => {
    resolver.mutate({ id: sol.id, estado });
  };

  return (
    <section className="bg-card border-border/60 space-y-4 rounded-2xl border p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold">Bandeja de solicitudes de acceso</h2>
          <p className="text-muted-foreground text-xs">
            Pedidos verificados por estudiantes o personal para restablecer credenciales o accesos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-muted/60 flex items-center rounded-xl p-0.5 text-xs">
            {FILTROS_ESTADO.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setFiltroEstado(f.value)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                  filtroEstado === f.value
                    ? "bg-card text-foreground font-semibold shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="h-8 gap-1.5 rounded-xl text-xs"
          >
            <HugeiconsIcon
              icon={RefreshIcon}
              size={14}
              className={isFetching ? "animate-spin" : undefined}
            />
            Actualizar
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Spinner className="size-5" />
        </div>
      ) : solicitudes.length === 0 ? (
        <div className="text-muted-foreground rounded-xl border border-dashed py-8 text-center text-xs">
          <HugeiconsIcon icon={InboxIcon} size={24} className="mx-auto mb-2 opacity-60" />
          <p>No hay solicitudes en este estado.</p>
        </div>
      ) : (
        <div className="divide-border divide-y rounded-xl border">
          {solicitudes.map((sol) => (
            <div
              key={sol.id}
              className="flex flex-col justify-between gap-3 p-3.5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-foreground truncate text-sm font-semibold">
                    {sol.nombreCompleto}
                  </span>
                  <StatusBadge tone="brand">{ETIQUETA_TIPO[sol.tipo] ?? sol.tipo}</StatusBadge>
                  <StatusBadge tone={TONE_ESTADO[sol.estado]}>
                    {ETIQUETA_ESTADO[sol.estado]}
                  </StatusBadge>
                </div>
                <p className="text-muted-foreground text-xs">
                  DNI: <span className="font-mono">{sol.documento}</span>
                  {sol.nombreUsuario && (
                    <>
                      {" · Usuario: "}
                      <span className="font-mono">{sol.nombreUsuario}</span>
                    </>
                  )}
                  {" · Solicitado: "}
                  {formatDate(sol.creadoEn)}
                  {sol.atendidoPorNombre && ` · Atendido por ${sol.atendidoPorNombre}`}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => onAtenderPersona(sol.personaId)}
                  className="h-8 gap-1.5 text-xs"
                >
                  <HugeiconsIcon icon={Key01Icon} size={14} />
                  Abrir ficha
                </Button>

                {sol.estado === "pendiente" && (
                  <>
                    <Button
                      type="button"
                      size="sm"
                      disabled={resolver.isPending}
                      onClick={() => handleResolver(sol, "atendida")}
                      className="h-8 gap-1 text-xs"
                    >
                      <HugeiconsIcon icon={CheckmarkCircle02Icon} size={14} />
                      Atendida
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={resolver.isPending}
                      onClick={() => handleResolver(sol, "rechazada")}
                      className="text-destructive hover:bg-destructive/10 h-8 gap-1 text-xs"
                    >
                      <HugeiconsIcon icon={Cancel01Icon} size={14} />
                      Rechazar
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

"use client";

import * as React from "react";
import { ComputerIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ESTADO_EQUIPO_ACCESO, ESTADO_EQUIPO_ACCESO_META } from "@/features/equipos-acceso/consts";
import type { EquipoAcceso } from "@/features/equipos-acceso/types";
import { formatDateTime } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { ACCION_EQUIPO_AGENTE_TEXTOS } from "../consts";
import { useEquiposAgente, useResolverEquipoAgente } from "../hooks";
import type { AccionEquipoAgente } from "../types";

interface Pendiente {
  equipo: EquipoAcceso;
  accion: AccionEquipoAgente;
}

function TarjetaEquipo({
  equipo,
  ocupado,
  onResolver,
}: {
  equipo: EquipoAcceso;
  ocupado: boolean;
  onResolver: (accion: AccionEquipoAgente) => void;
}) {
  const aprobado = equipo.estado === ESTADO_EQUIPO_ACCESO.AUTORIZADO;
  const pendiente = equipo.estado === ESTADO_EQUIPO_ACCESO.PENDIENTE;
  const meta = ESTADO_EQUIPO_ACCESO_META[equipo.estado];
  const datos = [
    ["Cuenta", equipo.nombreUsuario],
    ["IP", equipo.ip],
    ["Solicitado", formatDateTime(equipo.solicitadoEn)],
    ["Último acceso", equipo.ultimoAcceso ? formatDateTime(equipo.ultimoAcceso) : null],
    ["Resuelto por", equipo.resueltoPor],
    ["Motivo", equipo.motivo],
  ].filter(([, valor]) => valor);

  return (
    <li
      className={cn(
        "bg-card flex flex-col gap-4 rounded-2xl border p-4 shadow-xs",
        aprobado && "border-emerald-500/50",
        pendiente && "border-amber-500/60",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-16 shrink-0 items-center justify-center rounded-2xl",
            aprobado
              ? "bg-emerald-500/10 text-emerald-600"
              : pendiente
                ? "bg-amber-500/10 text-amber-600"
                : "bg-muted text-muted-foreground",
          )}
        >
          <HugeiconsIcon icon={ComputerIcon} className="size-9" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-foreground text-base font-bold wrap-break-word">{equipo.nombre}</p>
          <StatusBadge tone={meta?.tone ?? "neutral"} dot size="sm">
            {aprobado ? "Aprobado" : (meta?.label ?? "Desconocido")}
          </StatusBadge>
        </div>
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
        {datos.map(([titulo, valor]) => (
          <div key={titulo} className="contents">
            <dt className="text-muted-foreground">{titulo}</dt>
            <dd className="text-foreground font-medium">{valor}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto flex justify-end gap-2">
        {pendiente && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onResolver("rechazar")}
            disabled={ocupado}
          >
            Rechazar
          </Button>
        )}
        {aprobado ? (
          <Button
            size="sm"
            variant="outline"
            className="border-destructive/50 text-destructive"
            onClick={() => onResolver("revocar")}
            disabled={ocupado}
          >
            Revocar
          </Button>
        ) : (
          <Button size="sm" onClick={() => onResolver("aprobar")} disabled={ocupado}>
            Aprobar
          </Button>
        )}
      </div>
    </li>
  );
}

/** Equipos del programa del reloj: aprobar, rechazar y revocar. */
export function EquiposAgenteTable() {
  const { data: equipos = [], isLoading, isError, refetch } = useEquiposAgente();
  const resolver = useResolverEquipoAgente();
  const [pendiente, setPendiente] = React.useState<Pendiente | null>(null);
  const [motivo, setMotivo] = React.useState("");

  const abrir = (equipo: EquipoAcceso, accion: AccionEquipoAgente) => {
    setMotivo("");
    setPendiente({ equipo, accion });
  };

  const confirmar = () => {
    if (!pendiente) return;
    resolver.mutate(
      { id: pendiente.equipo.id, accion: pendiente.accion, motivo },
      { onSuccess: () => setPendiente(null) },
    );
  };

  const textos = pendiente ? ACCION_EQUIPO_AGENTE_TEXTOS[pendiente.accion] : null;

  return (
    <>
      {isLoading ? (
        <p className="text-muted-foreground text-sm">Cargando equipos…</p>
      ) : isError ? (
        <div className="space-y-2" role="alert">
          <p className="text-destructive text-sm">No se pudieron cargar los equipos.</p>
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            Reintentar
          </Button>
        </div>
      ) : equipos.length === 0 ? (
        <p className="text-muted-foreground rounded-xl border border-dashed p-8 text-center text-sm">
          Aún no hay solicitudes. Cuando el programa del reloj se conecte desde un equipo nuevo,
          aparecerá aquí como pendiente.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {equipos.map((equipo) => (
            <TarjetaEquipo
              key={equipo.id}
              equipo={equipo}
              ocupado={resolver.isPending}
              onResolver={(accion) => abrir(equipo, accion)}
            />
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={pendiente !== null}
        onOpenChange={(abierto) => {
          if (!abierto) setPendiente(null);
        }}
        title={textos ? `${textos.titulo}: ${pendiente?.equipo.nombre}` : undefined}
        description={textos?.descripcion}
        confirmText={textos?.confirmar}
        variant={pendiente?.accion === "aprobar" ? "info" : "danger"}
        isLoading={resolver.isPending}
        onConfirm={confirmar}
      >
        {pendiente && pendiente.accion !== "aprobar" && (
          <Textarea
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            maxLength={255}
            placeholder="Motivo (opcional)"
            aria-label="Motivo"
          />
        )}
      </ConfirmDialog>
    </>
  );
}

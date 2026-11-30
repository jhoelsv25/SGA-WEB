import { ComputerIcon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { ESTADO_SOLICITUD_KIOSKO, ESTADO_SOLICITUD_KIOSKO_META } from "../consts";
import type { SolicitudKiosko } from "../types";
import { nombreDeSolicitud, parseUsuariosPermitidos } from "../utils";

const PROPOSITOS: Record<string, string> = {
  marcacion: "Marcación de asistencia",
  sesiones: "Firma de sesiones",
};

/** Una computadora que pidió ser kiosko, con su estado y sus datos. */
export function TarjetaKiosko({
  solicitud: s,
  ocupado,
  onAprobar,
  onRechazar,
  onRenombrar,
  onRevocar,
}: {
  solicitud: SolicitudKiosko;
  ocupado: boolean;
  onAprobar: () => void;
  onRechazar: () => void;
  onRenombrar: () => void;
  onRevocar: () => void;
}) {
  const aprobada = s.estado === ESTADO_SOLICITUD_KIOSKO.APROBADA;
  const pendiente = s.estado === ESTADO_SOLICITUD_KIOSKO.PENDIENTE;
  // Aprobada pero sin la clave del kiosko: otra computadora la reemplazó o está desactivado
  const meta =
    aprobada && !s.vigente
      ? { label: "Sin uso", tone: "neutral" as const }
      : aprobada
        ? { label: "Funcionando", tone: "success" as const }
        : ESTADO_SOLICITUD_KIOSKO_META[s.estado];
  const nombre = s.nombre ?? nombreDeSolicitud(s.numero);
  const datos = [
    ["Asignado a", s.equipoNombre ?? "Sin asignar"],
    ["Ubicación", s.ubicacion],
    ["Para", s.proposito && (PROPOSITOS[s.proposito] ?? s.proposito)],
    ["Usuarios", parseUsuariosPermitidos(s.usuariosPermitidos).join(", ")],
    ["Solicitado", formatDateTime(s.solicitadoEn)],
    ["Último uso", formatDateTime((s.vigente && s.ultimoAcceso) || s.ultimaConsultaEn)],
  ].filter(([, valor]) => valor);

  return (
    <li
      className={cn(
        "bg-card flex flex-col gap-4 rounded-2xl border p-4 shadow-xs",
        s.vigente && "border-emerald-500/50",
        pendiente && "border-amber-500/60",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-16 shrink-0 items-center justify-center rounded-2xl",
            s.vigente
              ? "bg-emerald-500/10 text-emerald-600"
              : pendiente
                ? "bg-amber-500/10 text-amber-600"
                : "bg-muted text-muted-foreground",
          )}
        >
          <HugeiconsIcon icon={ComputerIcon} className="size-9" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start justify-between gap-1">
            <p className="text-foreground text-base font-bold wrap-break-word">{nombre}</p>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 shrink-0"
              aria-label={`Editar el nombre de ${nombre}`}
              title="Editar nombre"
              onClick={onRenombrar}
            >
              <HugeiconsIcon icon={PencilEdit02Icon} className="size-4" />
            </Button>
          </div>
          <p className="text-muted-foreground font-mono text-xs">{s.codigo}</p>
          <StatusBadge tone={meta?.tone ?? "neutral"} dot size="sm">
            {meta?.label ?? "Desconocido"}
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
          <Button size="sm" variant="outline" onClick={onRechazar} disabled={ocupado}>
            Rechazar
          </Button>
        )}
        {aprobada ? (
          <Button
            size="sm"
            variant="outline"
            className="border-destructive/50 text-destructive"
            onClick={onRevocar}
            disabled={ocupado}
          >
            Revocar
          </Button>
        ) : (
          <Button size="sm" onClick={onAprobar} disabled={ocupado}>
            Aprobar
          </Button>
        )}
      </div>
    </li>
  );
}

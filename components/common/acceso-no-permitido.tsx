import Link from "next/link";
import { LockIcon } from "@hugeicons/core-free-icons";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";

const MENSAJE_POR_DEFECTO =
  "Su rol no tiene acceso a esta pantalla. Si lo necesita, pida el permiso a quien administra los roles.";

/** Única pantalla para decir que el rol activo no puede abrir lo que pidió. */
export function AccesoNoPermitido({ detalle = MENSAJE_POR_DEFECTO }: { detalle?: string }) {
  return (
    <EmptyState
      title="Acceso no permitido"
      description={detalle}
      icon={LockIcon}
      action={
        <Button asChild className="min-h-10">
          <Link href="/admin/dashboard">Ir al inicio</Link>
        </Button>
      }
    />
  );
}

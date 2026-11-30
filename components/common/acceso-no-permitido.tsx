import Link from "next/link";
import { SquareLock02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MENSAJE_POR_DEFECTO =
  "Su rol no tiene acceso a esta pantalla. Si lo necesita, pida el permiso a quien administra los roles.";

/**
 * Única pantalla para decir que el rol activo no puede abrir lo que pidió. Es una advertencia
 * (naranja, candado grande), no un error: nada falló y reintentar no cambia el resultado.
 */
export function AccesoNoPermitido({
  detalle = MENSAJE_POR_DEFECTO,
  className,
}: {
  detalle?: string;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "border-warning/40 bg-warning/10 flex min-h-90 flex-col items-center justify-center rounded-xl border p-8 text-center",
        className,
      )}
    >
      <div className="border-warning/40 bg-warning/20 text-warning-text flex size-28 shrink-0 items-center justify-center rounded-full border-2">
        <HugeiconsIcon icon={SquareLock02Icon} size={64} strokeWidth={1.8} aria-hidden="true" />
      </div>
      <h3 className="text-warning-text mt-5 text-xl font-bold">Acceso no permitido</h3>
      <p className="text-muted-foreground mt-2 max-w-md text-sm">{detalle}</p>
      <Button asChild className="mt-6 min-h-10">
        <Link href="/admin/dashboard">Ir al inicio</Link>
      </Button>
    </div>
  );
}

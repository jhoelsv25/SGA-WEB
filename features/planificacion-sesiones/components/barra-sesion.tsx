import Link from "next/link";
import { SparklesIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { ESTADOS_PLANIFICACION, MENU_PLANIFICACION_SESIONES } from "../consts";
import type { EstadoPlanificacion } from "../types";
import type { estadoSecciones } from "../utils";
import { ANCLAS_HOJA } from "./hoja/hoja-sesion-editable";

/**
 * Barra delgada que queda arriba mientras se escribe la sesión: avance, lo que falta y las
 * acciones (RF-024 V3). Una acción sin manejador no se muestra.
 */
export function BarraSesion({
  estado,
  hechas,
  total,
  falta,
  guardadoEn,
  sinPublicar,
  ocupada,
  cargandoDatos,
  herramientas,
  autoguardado,
  onAutoguardado,
  onAsistirIa,
  onGuardar,
  onPublicar,
  onDescargar,
}: {
  estado: EstadoPlanificacion;
  hechas: number;
  total: number;
  falta?: ReturnType<typeof estadoSecciones>[number];
  guardadoEn: Date | null;
  sinPublicar: boolean;
  ocupada: boolean;
  /** Mientras llegan los datos del sistema no se puede publicar. */
  cargandoDatos: boolean;
  autoguardado: boolean;
  /** Formato del texto; queda siempre a la vista junto a las acciones. */
  herramientas?: React.ReactNode;
  onAutoguardado?: (activo: boolean) => void;
  onAsistirIa?: () => void;
  onGuardar?: () => void;
  onPublicar?: () => void;
  onDescargar?: (tipo: "pdf" | "docx") => void;
}) {
  const { etiqueta, tono } = ESTADOS_PLANIFICACION[estado];
  const aviso = sinPublicar
    ? "Hay cambios sin guardar"
    : guardadoEn
      ? `Guardado a las ${guardadoEn.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" })}`
      : estado === "borrador"
        ? autoguardado
          ? "El borrador se guarda solo"
          : "Guarde con «Guardar borrador»"
        : estado === "lista"
          ? "Puede editar directamente en la hoja"
          : "";
  const esActualizacionPublicada = estado === "lista";
  const publicarDeshabilitado =
    ocupada || cargandoDatos || (esActualizacionPublicada && !sinPublicar);
  return (
    <div className="bg-background border-border sticky -top-4 z-30 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-b-xl border border-t-0 px-3 py-2 shadow-sm md:-top-6 lg:-top-8">
      <div className="flex min-w-0 flex-1 basis-72 flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <StatusBadge tone={tono}>{etiqueta}</StatusBadge>
        <span className="font-medium whitespace-nowrap">
          {hechas} de {total} partes listas
        </span>
        <Progress value={hechas} max={total} aria-label="Avance de la sesión" className="w-24" />
        <p className="text-muted-foreground min-w-0 truncate text-xs" role="status">
          {aviso}
          {falta && (
            <>
              {aviso && " · "}Falta:{" "}
              <a
                href={`#${ANCLAS_HOJA[falta.clave]}`}
                className="text-foreground underline underline-offset-2"
              >
                {falta.etiqueta}
              </a>
            </>
          )}
        </p>
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        <Button asChild variant="ghost" size="sm" className="rounded-full">
          <Link href={MENU_PLANIFICACION_SESIONES}>Volver</Link>
        </Button>
        {onAsistirIa && (
          <Button
            variant="secondary"
            size="sm"
            className="gap-1.5 rounded-full"
            disabled={ocupada}
            onClick={onAsistirIa}
          >
            <HugeiconsIcon icon={SparklesIcon} className="size-3.5" />
            Asistente IA
          </Button>
        )}
        {onAutoguardado && (
          <label className="flex items-center gap-2 text-xs font-medium">
            <Switch checked={autoguardado} onCheckedChange={onAutoguardado} />
            Autoguardado
          </label>
        )}
        {onGuardar && (
          <Button
            variant="outline"
            size="sm"
            className="rounded-full"
            disabled={ocupada}
            onClick={onGuardar}
          >
            Guardar borrador
          </Button>
        )}
        {onPublicar && (
          <Button
            size="sm"
            variant={esActualizacionPublicada && !sinPublicar ? "outline" : "default"}
            className="rounded-full"
            disabled={publicarDeshabilitado}
            onClick={onPublicar}
          >
            {esActualizacionPublicada ? "Guardar cambios" : "Publicar para seguimiento"}
          </Button>
        )}
        {onDescargar && (
          <>
            <Button
              size="sm"
              variant={
                onPublicar && (!esActualizacionPublicada || sinPublicar) ? "outline" : "default"
              }
              className="rounded-full"
              onClick={() => onDescargar("docx")}
            >
              Descargar en Word
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() => onDescargar("pdf")}
            >
              PDF
            </Button>
          </>
        )}
      </div>
      {herramientas && <div className="border-border/60 w-full border-t pt-1">{herramientas}</div>}
    </div>
  );
}

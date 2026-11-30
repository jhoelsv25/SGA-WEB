"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Activity01Icon,
  ArrowUpRight01Icon,
  Calendar03Icon,
  CloudUploadIcon,
  Delete02Icon,
  Download01Icon,
  File01Icon,
  FileEditIcon,
  Image01Icon,
  Link01Icon,
  MoreVerticalIcon,
  PlayIcon,
  Presentation01Icon,
  Table01Icon,
  Video01Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDate } from "@/lib/formatters/date";
import { urlDeArchivo } from "../../api";
import { nombreDeAdjunto } from "../../utils";
import { PLAZO_CONFIG } from "../../consts";
import type { AdjuntoMaterial, Material, TipoMaterial } from "../../types";
import { VideoReproductorModal } from "../modals/video-reproductor-modal";
import { VisorArchivoModal } from "../modals/visor-archivo-modal";

export interface MaterialFilaProps {
  material: Material;
  puedeAdministrar: boolean;
  onPublicar: (material: Material) => void;
  onEditar?: (material: Material) => void;
  onSolicitarCambio: (material: Material) => void;
  onRetirar: (material: Material) => void;
  onVerActividad?: (material: Material) => void;
  onRegistrarVisualizacion?: (material: Material, accion: "visualizo" | "descargo") => void;
}

function obtenerConfigTipo(tipo: TipoMaterial) {
  switch (tipo) {
    case "documento":
      return {
        icon: File01Icon,
        color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
        label: "Documento",
      };
    case "presentacion":
      return {
        icon: Presentation01Icon,
        color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
        label: "Presentación",
      };
    case "hoja_calculo":
      return {
        icon: Table01Icon,
        color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
        label: "Hoja de cálculo",
      };
    case "video":
      return {
        icon: Video01Icon,
        color: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
        label: "Video",
      };
    case "enlace":
      return {
        icon: Link01Icon,
        color: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
        label: "Enlace web",
      };
    case "imagen":
      return {
        icon: Image01Icon,
        color: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20",
        label: "Imagen",
      };
    default:
      return {
        icon: File01Icon,
        color: "bg-primary/10 text-primary border-primary/20",
        label: "Archivo",
      };
  }
}

const EXTENSIONES_VISOR_MODAL = [
  ".pdf",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".mp4",
  ".webm",
  ".mov",
  ".mp3",
  ".wav",
  ".m4a",
  ".txt",
  ".csv",
];

function esVideoEnlaceExterno(url: string): boolean {
  return (
    url.includes("youtube.com") ||
    url.includes("youtu.be") ||
    url.includes("vimeo.com") ||
    url.includes("drive.google.com") ||
    /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url)
  );
}

function esPrevisualizableEnModal(adj: AdjuntoMaterial): boolean {
  if (adj.tipo !== "archivo") return false;
  const ref = (adj.nombre || adj.url).split("?")[0]?.toLowerCase() ?? "";
  return EXTENSIONES_VISOR_MODAL.some((ext) => ref.endsWith(ext));
}

export function MaterialFila({
  material,
  puedeAdministrar,
  onPublicar,
  onEditar,
  onSolicitarCambio,
  onRetirar,
  onVerActividad,
  onRegistrarVisualizacion,
}: MaterialFilaProps) {
  const [videoModalUrl, setVideoModalUrl] = React.useState<string | null>(null);
  const [archivoVisor, setArchivoVisor] = React.useState<{
    url: string;
    nombre: string;
  } | null>(null);

  const adjuntos: AdjuntoMaterial[] = React.useMemo(() => {
    if (Array.isArray(material.adjuntos) && material.adjuntos.length > 0) {
      return material.adjuntos;
    }
    if (material.url) {
      return [
        {
          tipo: /^https?:\/\//i.test(material.url) ? "enlace" : "archivo",
          url: material.url,
          nombre: material.archivoNombre,
        },
      ];
    }
    return [];
  }, [material.adjuntos, material.url, material.archivoNombre]);

  const adjuntoUnico = adjuntos.length === 1 ? adjuntos[0] : null;
  const tieneMultiples = adjuntos.length > 1;

  const plazo = material.plazo ? PLAZO_CONFIG[material.plazo] : null;
  const configTipo = obtenerConfigTipo(material.tipo);
  const ultimoCambio =
    material.cambiosDeFecha.length > 0
      ? material.cambiosDeFecha[material.cambiosDeFecha.length - 1]
      : null;

  const puedeReemplazar = puedeAdministrar && Boolean(material.publicadoEn && material.vigente);
  const puedeCambiarFecha =
    puedeAdministrar &&
    Boolean(material.esPlanificado && material.fechaCongelada && !material.solicitudAbierta);
  const puedeRetirar = puedeAdministrar && Boolean(material.publicadoEn && material.vigente);

  const tieneOpcionesMenu =
    puedeAdministrar &&
    (Boolean(onVerActividad) ||
      Boolean(onEditar) ||
      puedeReemplazar ||
      puedeCambiarFecha ||
      puedeRetirar);

  return (
    <>
      <div className="group border-border/70 bg-card hover:border-border flex flex-col justify-between gap-3.5 rounded-xl border p-3.5 transition-all hover:shadow-2xs sm:flex-row sm:items-center">
        {/* Contenido principal con icono de tipo */}
        <div className="flex min-w-0 items-start gap-3.5">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${configTipo.color}`}
          >
            <HugeiconsIcon icon={configTipo.icon} size={20} />
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-foreground truncate text-sm font-semibold">{material.titulo}</p>
              <span className="bg-muted text-muted-foreground rounded-md px-1.5 py-0.5 text-[10px] font-medium">
                {configTipo.label}
              </span>
              {material.esExtra && <StatusBadge tone="brand">Extra</StatusBadge>}
              {plazo && <StatusBadge tone={plazo.tone}>{plazo.label}</StatusBadge>}
              {puedeAdministrar && !material.visible && (
                <StatusBadge tone="neutral">Oculto</StatusBadge>
              )}
              {material.solicitudAbierta && (
                <StatusBadge tone="warning">Solicitud pendiente</StatusBadge>
              )}
              {!material.solicitudAbierta && ultimoCambio?.estado === "aprobada" && (
                <StatusBadge tone="success">Cambio de fecha aprobado</StatusBadge>
              )}
              {!material.solicitudAbierta && ultimoCambio?.estado === "rechazada" && (
                <StatusBadge tone="danger">Cambio de fecha rechazado</StatusBadge>
              )}
            </div>

            {material.descripcion && (
              <p className="text-muted-foreground line-clamp-2 text-xs">{material.descripcion}</p>
            )}

            <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
              {material.fechaProgramada && (
                <span className="flex items-center gap-1">
                  <HugeiconsIcon
                    icon={Calendar03Icon}
                    size={12}
                    className="text-muted-foreground/70"
                  />
                  <span>Programado: {formatDate(material.fechaProgramada)}</span>
                </span>
              )}
              {material.publicadoEn && (
                <span className="text-emerald-600 dark:text-emerald-400">
                  · Publicado: {formatDate(material.publicadoEn)}
                </span>
              )}
              {material.sesionClase?.fecha && (
                <span>· Clase: {formatDate(material.sesionClase.fecha)}</span>
              )}
            </div>

            {puedeAdministrar && ultimoCambio && (
              <p className="text-muted-foreground text-[11px]">
                Historial: {formatDate(ultimoCambio.fechaAnterior)} →{" "}
                {formatDate(ultimoCambio.fechaSolicitada)} ({ultimoCambio.estado})
                {ultimoCambio.respuesta ? ` · Respuesta: ${ultimoCambio.respuesta}` : ""}
              </p>
            )}

            {/* Lista de múltiples adjuntos cuando hay más de 1 recurso */}
            {tieneMultiples && (
              <div className="mt-2 space-y-1.5 pt-1">
                {adjuntos.map((adj, idx) => {
                  const nombre =
                    adj.nombre || (adj.tipo === "enlace" ? adj.url : nombreDeAdjunto(adj.url));
                  const esVideoAdj = esVideoEnlaceExterno(adj.url);
                  const puedeModal = esPrevisualizableEnModal(adj);

                  return (
                    <div
                      key={`${adj.url}-${idx}`}
                      className="bg-muted/30 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        <HugeiconsIcon
                          icon={
                            esVideoAdj
                              ? Video01Icon
                              : adj.tipo === "enlace"
                                ? Link01Icon
                                : File01Icon
                          }
                          size={14}
                          className="text-primary shrink-0"
                        />
                        <span className="truncate font-medium">{nombre}</span>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        {esVideoAdj ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 gap-1 px-2 text-[11px]"
                            onClick={() => {
                              setVideoModalUrl(adj.url);
                              onRegistrarVisualizacion?.(material, "visualizo");
                            }}
                          >
                            <HugeiconsIcon icon={PlayIcon} size={12} />
                            Ver video
                          </Button>
                        ) : adj.tipo === "enlace" ? (
                          <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="h-7 gap-1 px-2 text-[11px]"
                            onClick={() => onRegistrarVisualizacion?.(material, "visualizo")}
                          >
                            <Link href={urlDeArchivo(adj.url)} target="_blank" rel="noreferrer">
                              <span>Abrir</span>
                              <HugeiconsIcon icon={ArrowUpRight01Icon} size={12} />
                            </Link>
                          </Button>
                        ) : (
                          <>
                            {puedeModal && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 gap-1 px-2 text-[11px]"
                                onClick={() => {
                                  setArchivoVisor({ url: adj.url, nombre });
                                  onRegistrarVisualizacion?.(material, "visualizo");
                                }}
                              >
                                <HugeiconsIcon icon={ViewIcon} size={12} />
                                Ver archivo
                              </Button>
                            )}
                            <Button
                              asChild
                              variant={puedeModal ? "ghost" : "outline"}
                              size="sm"
                              className={
                                puedeModal ? "h-7 px-1.5 text-[11px]" : "h-7 gap-1 px-2 text-[11px]"
                              }
                              onClick={() => onRegistrarVisualizacion?.(material, "descargo")}
                            >
                              <a
                                href={urlDeArchivo(adj.url)}
                                download={nombre}
                                title="Descargar archivo"
                              >
                                <HugeiconsIcon icon={Download01Icon} size={12} />
                                {!puedeModal && <span>Descargar</span>}
                              </a>
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Botones de acción principales (cuando hay 1 adjunto) y menú contextual */}
        <div className="flex items-center gap-2 self-end sm:self-center">
          {adjuntoUnico && esVideoEnlaceExterno(adjuntoUnico.url) && (
            <Button
              type="button"
              variant="default"
              size="sm"
              className="h-8.5 gap-1.5 rounded-xl text-xs font-semibold shadow-xs"
              onClick={() => {
                setVideoModalUrl(adjuntoUnico.url);
                onRegistrarVisualizacion?.(material, "visualizo");
              }}
            >
              <HugeiconsIcon icon={PlayIcon} size={15} />
              <span>Ver video</span>
            </Button>
          )}

          {adjuntoUnico &&
            !esVideoEnlaceExterno(adjuntoUnico.url) &&
            adjuntoUnico.tipo === "enlace" && (
              <Button
                asChild
                variant="default"
                size="sm"
                className="h-8.5 gap-1.5 rounded-xl text-xs font-semibold shadow-xs"
                onClick={() => onRegistrarVisualizacion?.(material, "visualizo")}
              >
                <Link href={urlDeArchivo(adjuntoUnico.url)} target="_blank" rel="noreferrer">
                  <span>Abrir enlace</span>
                  <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} />
                </Link>
              </Button>
            )}

          {adjuntoUnico &&
            !esVideoEnlaceExterno(adjuntoUnico.url) &&
            adjuntoUnico.tipo === "archivo" && (
              <>
                {esPrevisualizableEnModal(adjuntoUnico) ? (
                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    className="h-8.5 gap-1.5 rounded-xl text-xs font-semibold shadow-xs"
                    onClick={() => {
                      const nombre = adjuntoUnico.nombre || nombreDeAdjunto(adjuntoUnico.url);
                      setArchivoVisor({ url: adjuntoUnico.url, nombre });
                      onRegistrarVisualizacion?.(material, "visualizo");
                    }}
                  >
                    <HugeiconsIcon icon={ViewIcon} size={14} />
                    <span>Ver material</span>
                  </Button>
                ) : (
                  <Button
                    asChild
                    variant="default"
                    size="sm"
                    className="h-8.5 gap-1.5 rounded-xl text-xs font-semibold shadow-xs"
                    onClick={() => onRegistrarVisualizacion?.(material, "descargo")}
                  >
                    <a
                      href={urlDeArchivo(adjuntoUnico.url)}
                      download={adjuntoUnico.nombre || nombreDeAdjunto(adjuntoUnico.url)}
                    >
                      <span>Descargar</span>
                      <HugeiconsIcon icon={Download01Icon} size={14} />
                    </a>
                  </Button>
                )}
              </>
            )}

          {/* Botón de publicar si aún no tiene archivo/publicación */}
          {puedeAdministrar && !material.publicadoEn && (
            <Button
              type="button"
              variant="default"
              size="sm"
              className="h-8.5 gap-1.5 rounded-xl text-xs font-semibold shadow-xs"
              onClick={() => onPublicar(material)}
            >
              <HugeiconsIcon icon={CloudUploadIcon} size={14} />
              <span>Publicar</span>
            </Button>
          )}

          {/* Menú de opciones secundarias (tres puntos) */}
          {tieneOpcionesMenu && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="text-muted-foreground hover:text-foreground h-8.5 w-8.5 rounded-xl"
                  title="Más opciones"
                >
                  <HugeiconsIcon icon={MoreVerticalIcon} size={16} />
                  <span className="sr-only">Más opciones</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                {onVerActividad && (
                  <DropdownMenuItem
                    onClick={() => onVerActividad(material)}
                    className="gap-2 text-xs"
                  >
                    <HugeiconsIcon icon={Activity01Icon} size={15} />
                    <span>Ver actividad</span>
                  </DropdownMenuItem>
                )}

                {onEditar && (
                  <DropdownMenuItem onClick={() => onEditar(material)} className="gap-2 text-xs">
                    <HugeiconsIcon icon={FileEditIcon} size={15} />
                    <span>Editar detalles</span>
                  </DropdownMenuItem>
                )}

                {puedeReemplazar && (
                  <DropdownMenuItem onClick={() => onPublicar(material)} className="gap-2 text-xs">
                    <HugeiconsIcon icon={CloudUploadIcon} size={15} />
                    <span>Reemplazar material</span>
                  </DropdownMenuItem>
                )}

                {puedeCambiarFecha && (
                  <DropdownMenuItem
                    onClick={() => onSolicitarCambio(material)}
                    className="gap-2 text-xs"
                  >
                    <HugeiconsIcon icon={Calendar03Icon} size={15} />
                    <span>Cambiar fecha</span>
                  </DropdownMenuItem>
                )}

                {puedeRetirar && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => onRetirar(material)}
                      className="text-destructive focus:text-destructive focus:bg-destructive/10 gap-2 text-xs"
                    >
                      <HugeiconsIcon icon={Delete02Icon} size={15} />
                      <span>Retirar material</span>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Modal de reproducción embebida de videos */}
      {videoModalUrl && (
        <VideoReproductorModal
          material={{ ...material, url: videoModalUrl }}
          open={Boolean(videoModalUrl)}
          onOpenChange={(open) => !open && setVideoModalUrl(null)}
        />
      )}

      {/* Visor integrado de archivos (PDF, imágenes, audio, video, texto) */}
      <VisorArchivoModal
        open={Boolean(archivoVisor)}
        onOpenChange={(open) => !open && setArchivoVisor(null)}
        archivoUrl={archivoVisor?.url ?? null}
        archivoNombre={archivoVisor?.nombre}
        subtitulo={material.titulo}
      />
    </>
  );
}

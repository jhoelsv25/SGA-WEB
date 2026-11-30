"use client";

import * as React from "react";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  Attachment01Icon,
  Download01Icon,
  File01Icon,
  Link01Icon,
  Pdf01Icon,
  PlayIcon,
  Video01Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { urlDeArchivo } from "../../../api";
import { nombreDeAdjunto } from "../../../utils";
import type { AdjuntoPublicacion } from "../../../types";
import {
  obtenerEmbedDriveUrl,
  obtenerEmbedVimeoUrl,
  obtenerEmbedYoutubeUrl,
} from "../../modals/video-reproductor-modal";
import { VisorArchivoModal } from "../../modals/visor-archivo-modal";

const EXTENSIONES_IMAGEN = [".png", ".jpg", ".jpeg", ".webp", ".gif"];
const EXTENSIONES_PREVISUALIZABLES = [
  ".pdf",
  ".mp4",
  ".webm",
  ".mov",
  ".mp3",
  ".wav",
  ".m4a",
  ".txt",
  ".csv",
];

function extraerYoutubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([^"&?/\s]{11})/i,
  );
  return match?.[1] ?? null;
}

function esImagenAdjunto(adjunto: AdjuntoPublicacion): boolean {
  if (adjunto.tipo !== "archivo") return false;
  const ref = (adjunto.nombre || adjunto.url).split("?")[0]?.toLowerCase() ?? "";
  return EXTENSIONES_IMAGEN.some((ext) => ref.endsWith(ext));
}

function esPrevisualizableEnModal(adjunto: AdjuntoPublicacion): boolean {
  if (adjunto.tipo !== "archivo") return false;
  const ref = (adjunto.nombre || adjunto.url).split("?")[0]?.toLowerCase() ?? "";
  return EXTENSIONES_PREVISUALIZABLES.some((ext) => ref.endsWith(ext));
}

function esPdfAdjunto(adjunto: AdjuntoPublicacion): boolean {
  const ref = (adjunto.nombre || adjunto.url).split("?")[0]?.toLowerCase() ?? "";
  return ref.endsWith(".pdf");
}

function esVideoArchivo(adjunto: AdjuntoPublicacion): boolean {
  const ref = (adjunto.nombre || adjunto.url).split("?")[0]?.toLowerCase() ?? "";
  return ref.endsWith(".mp4") || ref.endsWith(".webm") || ref.endsWith(".mov");
}

function obtenerEmbedVideo(url: string): {
  embedUrl: string;
  proveedor: string;
  thumbnailUrl?: string;
} | null {
  const yt = obtenerEmbedYoutubeUrl(url);
  if (yt) {
    const id = extraerYoutubeId(url);
    return {
      embedUrl: yt,
      proveedor: "YouTube",
      thumbnailUrl: id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : undefined,
    };
  }
  const vimeo = obtenerEmbedVimeoUrl(url);
  if (vimeo) {
    return { embedUrl: vimeo, proveedor: "Vimeo" };
  }
  const drive = obtenerEmbedDriveUrl(url);
  if (drive) {
    return { embedUrl: drive, proveedor: "Google Drive" };
  }
  return null;
}

function obtenerHostLegible(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "Enlace externo";
  }
}

function TarjetaVideoEmbebido({
  url,
  embedUrl,
  proveedor,
  thumbnailUrl,
}: {
  url: string;
  embedUrl: string;
  proveedor: string;
  thumbnailUrl?: string;
}) {
  const [reproduciendo, setReproduciendo] = React.useState(false);

  return (
    <div className="bg-muted/30 overflow-hidden rounded-xl border">
      {reproduciendo ? (
        <div className="relative aspect-video w-full bg-black">
          <iframe
            src={embedUrl}
            title={`Video de ${proveedor}`}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setReproduciendo(true)}
          className="group relative flex aspect-video w-full items-center justify-center overflow-hidden bg-slate-950 text-white"
        >
          {thumbnailUrl ? (
            <Image
              src={thumbnailUrl}
              alt={`Vista previa de video en ${proveedor}`}
              fill
              unoptimized
              className="object-cover opacity-85 transition-transform duration-300 group-hover:scale-105 group-hover:opacity-75"
              sizes="(max-width: 768px) 100vw, 680px"
            />
          ) : (
            <div className="from-primary/30 absolute inset-0 bg-linear-to-br to-slate-900" />
          )}
          <div className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/35" />
          <div className="bg-primary/95 relative z-10 flex size-14 items-center justify-center rounded-full shadow-lg transition-transform group-hover:scale-110">
            <HugeiconsIcon icon={PlayIcon} size={24} className="ml-0.5 text-white" />
          </div>
          <span className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
            <HugeiconsIcon icon={Video01Icon} size={13} />
            Reproducir video de {proveedor}
          </span>
        </button>
      )}

      <div className="bg-background/90 flex flex-wrap items-center justify-between gap-2 border-t px-3 py-2 text-xs">
        <div className="flex min-w-0 items-center gap-2">
          <HugeiconsIcon icon={Video01Icon} size={15} className="text-primary shrink-0" />
          <span className="text-muted-foreground truncate">{url}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {!reproduciendo && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="h-7 gap-1 px-2.5 text-xs"
              onClick={() => setReproduciendo(true)}
            >
              <HugeiconsIcon icon={PlayIcon} size={12} />
              Ver aquí
            </Button>
          )}
          <Button asChild variant="outline" size="sm" className="h-7 gap-1 px-2.5 text-xs">
            <a href={url} target="_blank" rel="noopener noreferrer">
              <span>Abrir</span>
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={13} />
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}

export function normalizarAdjuntosPublicacion(
  adjuntos?: AdjuntoPublicacion[],
  adjuntoUrl?: string | null,
): AdjuntoPublicacion[] {
  if (Array.isArray(adjuntos) && adjuntos.length > 0) {
    return adjuntos;
  }
  if (adjuntoUrl) {
    return [
      {
        tipo: /^https?:\/\//i.test(adjuntoUrl) ? "enlace" : "archivo",
        url: adjuntoUrl,
      },
    ];
  }
  return [];
}

export function AdjuntosPublicacion({
  adjuntos,
  adjuntoUrl,
  autorNombre,
}: {
  adjuntos?: AdjuntoPublicacion[];
  adjuntoUrl?: string | null;
  autorNombre?: string;
}) {
  const lista = React.useMemo(
    () => normalizarAdjuntosPublicacion(adjuntos, adjuntoUrl),
    [adjuntos, adjuntoUrl],
  );
  const [archivoVisor, setArchivoVisor] = React.useState<{
    url: string;
    nombre: string;
  } | null>(null);

  if (lista.length === 0) return null;

  const imagenes = lista.filter(esImagenAdjunto);
  const otros = lista.filter((a) => !esImagenAdjunto(a));

  return (
    <div className="space-y-3">
      {/* Galería interactiva de imágenes */}
      {imagenes.length > 0 && (
        <div
          className={`grid gap-2 ${
            imagenes.length === 1
              ? "grid-cols-1"
              : imagenes.length === 2
                ? "grid-cols-1 sm:grid-cols-2"
                : "grid-cols-2 sm:grid-cols-3"
          }`}
        >
          {imagenes.map((img, idx) => {
            const nombre = img.nombre || nombreDeAdjunto(img.url);
            return (
              <button
                key={`${img.url}-${idx}`}
                type="button"
                onClick={() => setArchivoVisor({ url: img.url, nombre })}
                className="group bg-muted/40 relative aspect-video w-full overflow-hidden rounded-xl border text-left"
              >
                <Image
                  src={urlDeArchivo(img.url)}
                  alt={nombre}
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-200 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 480px"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-linear-to-t from-black/70 via-black/30 to-transparent px-2.5 py-2 text-[11px] text-white opacity-90 transition-opacity group-hover:opacity-100">
                  <span className="truncate font-medium">{nombre}</span>
                  <HugeiconsIcon icon={ViewIcon} size={14} className="shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Videos embebidos, enlaces web y documentos */}
      {otros.map((adj, idx) => {
        if (adj.tipo === "enlace") {
          const videoEmbed = obtenerEmbedVideo(adj.url);
          if (videoEmbed) {
            return (
              <TarjetaVideoEmbebido
                key={`${adj.url}-${idx}`}
                url={adj.url}
                embedUrl={videoEmbed.embedUrl}
                proveedor={videoEmbed.proveedor}
                thumbnailUrl={videoEmbed.thumbnailUrl}
              />
            );
          }

          return (
            <div
              key={`${adj.url}-${idx}`}
              className="bg-muted/30 flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-xs"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <div className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-lg">
                  <HugeiconsIcon icon={Link01Icon} size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-foreground truncate font-semibold">
                    {adj.nombre || obtenerHostLegible(adj.url)}
                  </p>
                  <p className="text-muted-foreground truncate text-[11px]">{adj.url}</p>
                </div>
              </div>
              <Button asChild variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                <a href={adj.url} target="_blank" rel="noopener noreferrer">
                  <span>Abrir enlace</span>
                  <HugeiconsIcon icon={ArrowUpRight01Icon} size={13} />
                </a>
              </Button>
            </div>
          );
        }

        const nombre = adj.nombre || nombreDeAdjunto(adj.url);
        const puedeVerModal = esPrevisualizableEnModal(adj);
        const icono = esPdfAdjunto(adj)
          ? Pdf01Icon
          : esVideoArchivo(adj)
            ? Video01Icon
            : File01Icon;

        return (
          <div
            key={`${adj.url}-${idx}`}
            className="bg-muted/30 flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-xs"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <div className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-lg">
                <HugeiconsIcon icon={icono ?? Attachment01Icon} size={16} />
              </div>
              <span className="text-foreground truncate font-medium">{nombre}</span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {puedeVerModal && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1.5 text-xs"
                  onClick={() => setArchivoVisor({ url: adj.url, nombre })}
                >
                  <HugeiconsIcon icon={ViewIcon} size={14} />
                  Ver archivo
                </Button>
              )}
              <Button
                asChild
                variant={puedeVerModal ? "ghost" : "outline"}
                size="sm"
                className={puedeVerModal ? "h-8 px-2 text-xs" : "h-8 gap-1.5 text-xs"}
              >
                <a href={urlDeArchivo(adj.url)} download={nombre} title="Descargar archivo">
                  <HugeiconsIcon icon={Download01Icon} size={14} />
                  {!puedeVerModal && <span>Descargar</span>}
                </a>
              </Button>
            </div>
          </div>
        );
      })}

      <VisorArchivoModal
        open={Boolean(archivoVisor)}
        onOpenChange={(open) => !open && setArchivoVisor(null)}
        archivoUrl={archivoVisor?.url ?? null}
        archivoNombre={archivoVisor?.nombre}
        subtitulo={autorNombre ? `Compartido por ${autorNombre} en el muro` : "Adjunto del muro"}
      />
    </div>
  );
}

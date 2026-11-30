"use client";

import * as React from "react";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  Download01Icon,
  File01Icon,
  Image01Icon,
  MinusSignIcon,
  Pdf01Icon,
  RefreshIcon,
} from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { urlDeArchivo } from "../../api";

type TipoVistaPrevia = "pdf" | "imagen" | "video" | "audio" | "texto" | "otro";

function detectarTipoArchivo(nombre: string, mime?: string): TipoVistaPrevia {
  const tipoMime = (mime ?? "").toLowerCase();
  const ext = nombre.split("?")[0]?.split(".").pop()?.toLowerCase() ?? "";

  if (tipoMime.includes("pdf") || ext === "pdf") return "pdf";
  if (
    tipoMime.startsWith("image/") ||
    ["png", "jpg", "jpeg", "webp", "gif", "bmp", "svg"].includes(ext)
  ) {
    return "imagen";
  }
  if (tipoMime.startsWith("video/") || ["mp4", "webm", "mov", "m4v", "ogv"].includes(ext)) {
    return "video";
  }
  if (tipoMime.startsWith("audio/") || ["mp3", "wav", "ogg", "m4a", "aac"].includes(ext)) {
    return "audio";
  }
  if (
    tipoMime.startsWith("text/") ||
    tipoMime.includes("json") ||
    ["txt", "csv", "md", "json", "xml"].includes(ext)
  ) {
    return "texto";
  }
  return "otro";
}

interface EstadoCargaArchivo {
  cargando: boolean;
  blobUrl: string | null;
  contenidoTexto: string | null;
  mimeDetectado: string;
  error: string | null;
}

function VisorArchivoContenido({
  archivoUrl,
  nombreVisible,
  onClose,
  onReintentar,
}: {
  archivoUrl: string;
  nombreVisible: string;
  onClose: () => void;
  onReintentar: () => void;
}) {
  const [estado, setEstado] = React.useState<EstadoCargaArchivo>({
    cargando: true,
    blobUrl: null,
    contenidoTexto: null,
    mimeDetectado: "",
    error: null,
  });
  const [zoom, setZoom] = React.useState(100);

  const tipoVista = React.useMemo(
    () => detectarTipoArchivo(nombreVisible, estado.mimeDetectado),
    [nombreVisible, estado.mimeDetectado],
  );

  React.useEffect(() => {
    const controller = new AbortController();
    let urlActiva: string | null = null;
    let activo = true;

    const cargar = async () => {
      try {
        const urlCompleta = urlDeArchivo(archivoUrl);
        if (urlCompleta === "#") {
          throw new Error("La ruta del archivo no es válida.");
        }

        const resp = await fetch(urlCompleta, {
          credentials: "include",
          signal: controller.signal,
        });
        if (!resp.ok) {
          throw new Error(`No se pudo cargar el archivo (${resp.status}).`);
        }

        const contentType = resp.headers.get("content-type") ?? "";
        const blob = await resp.blob();
        if (!activo) return;

        const mimeFinal = contentType || blob.type;
        const tipo = detectarTipoArchivo(nombreVisible, mimeFinal);
        const texto = tipo === "texto" ? await blob.text() : null;
        if (!activo) return;

        urlActiva = window.URL.createObjectURL(blob);
        setEstado({
          cargando: false,
          blobUrl: urlActiva,
          contenidoTexto: texto,
          mimeDetectado: mimeFinal,
          error: null,
        });
      } catch (err) {
        if (!activo || controller.signal.aborted) return;
        setEstado({
          cargando: false,
          blobUrl: null,
          contenidoTexto: null,
          mimeDetectado: "",
          error:
            err instanceof Error
              ? err.message
              : "No se pudo cargar la vista previa del archivo. Intente descargarlo.",
        });
      }
    };

    void cargar();

    return () => {
      activo = false;
      controller.abort();
      if (urlActiva) {
        window.URL.revokeObjectURL(urlActiva);
      }
    };
  }, [archivoUrl, nombreVisible]);

  const handleDescargar = () => {
    const href = estado.blobUrl ?? urlDeArchivo(archivoUrl);
    if (href === "#") return;
    const a = document.createElement("a");
    a.href = href;
    a.download = nombreVisible;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-4 py-1">
      {estado.cargando ? (
        <div className="bg-muted/20 flex h-[65vh] flex-col items-center justify-center gap-3 rounded-xl border">
          <Spinner />
          <p className="text-muted-foreground text-xs">Cargando vista previa del archivo...</p>
        </div>
      ) : estado.error ? (
        <div className="bg-muted/20 flex h-[45vh] flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-6 text-center">
          <HugeiconsIcon icon={File01Icon} size={32} className="text-muted-foreground" />
          <div className="space-y-1">
            <p className="text-sm font-semibold">No se pudo mostrar la vista previa</p>
            <p className="text-muted-foreground max-w-md text-xs">{estado.error}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onReintentar}
              className="gap-1.5"
            >
              <HugeiconsIcon icon={RefreshIcon} size={14} />
              Reintentar
            </Button>
            <Button type="button" size="sm" onClick={handleDescargar} className="gap-1.5">
              <HugeiconsIcon icon={Download01Icon} size={14} />
              Descargar archivo
            </Button>
          </div>
        </div>
      ) : !estado.blobUrl ? null : tipoVista === "pdf" ? (
        <iframe
          src={estado.blobUrl}
          title={nombreVisible}
          className="h-[72vh] w-full rounded-xl border bg-white"
        />
      ) : tipoVista === "imagen" ? (
        <div className="bg-muted/30 flex h-[72vh] w-full items-center justify-center overflow-auto rounded-xl border p-4">
          <Image
            src={estado.blobUrl}
            alt={nombreVisible}
            width={1200}
            height={900}
            unoptimized
            style={{
              width: `${zoom}%`,
              height: "auto",
              maxWidth: zoom === 100 ? "100%" : "none",
            }}
            className="max-h-full rounded-lg object-contain transition-all"
          />
        </div>
      ) : tipoVista === "video" ? (
        <div className="flex max-h-[72vh] items-center justify-center overflow-hidden rounded-xl border bg-black">
          <video src={estado.blobUrl} controls className="max-h-[72vh] w-full" />
        </div>
      ) : tipoVista === "audio" ? (
        <div className="bg-muted/20 flex h-44 flex-col items-center justify-center gap-4 rounded-xl border p-6">
          <HugeiconsIcon icon={File01Icon} size={32} className="text-primary" />
          <audio src={estado.blobUrl} controls className="w-full max-w-lg" />
        </div>
      ) : tipoVista === "texto" && estado.contenidoTexto !== null ? (
        <pre className="bg-muted/30 max-h-[72vh] overflow-auto rounded-xl border p-4 font-mono text-xs whitespace-pre-wrap">
          {estado.contenidoTexto}
        </pre>
      ) : (
        <div className="bg-muted/20 flex h-[45vh] flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-6 text-center">
          <HugeiconsIcon icon={File01Icon} size={36} className="text-primary" />
          <div className="space-y-1">
            <p className="text-sm font-semibold">{nombreVisible}</p>
            <p className="text-muted-foreground max-w-md text-xs">
              Este formato de archivo no admite vista previa directa en el navegador. Puedes
              descargarlo para revisarlo en tu equipo.
            </p>
          </div>
          <Button type="button" size="sm" onClick={handleDescargar} className="gap-1.5">
            <HugeiconsIcon icon={Download01Icon} size={15} />
            Descargar archivo
          </Button>
        </div>
      )}

      <div className="border-border/60 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <div className="flex items-center gap-1.5">
          {tipoVista === "imagen" && estado.blobUrl && !estado.cargando && !estado.error && (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => setZoom((z) => Math.max(50, z - 25))}
                disabled={zoom <= 50}
                aria-label="Reducir zoom"
              >
                <HugeiconsIcon icon={MinusSignIcon} size={14} />
              </Button>
              <span className="text-muted-foreground min-w-12 text-center font-mono text-xs">
                {zoom}%
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => setZoom((z) => Math.min(200, z + 25))}
                disabled={zoom >= 200}
                aria-label="Aumentar zoom"
              >
                <HugeiconsIcon icon={Add01Icon} size={14} />
              </Button>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleDescargar}
            className="gap-1.5"
          >
            <HugeiconsIcon icon={Download01Icon} size={15} />
            Descargar
          </Button>
          <Button type="button" size="sm" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </div>
    </div>
  );
}

export interface VisorArchivoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  archivoUrl: string | null;
  archivoNombre?: string | null;
  subtitulo?: string | null;
}

/**
 * Visor modal integrado para archivos entregados en el Aula Virtual.
 * Carga el archivo autenticado como Blob URL para mostrar PDF, imágenes,
 * audio, video o texto sin salir de la pantalla de evaluación.
 */
export function VisorArchivoModal({
  open,
  onOpenChange,
  archivoUrl,
  archivoNombre,
  subtitulo,
}: VisorArchivoModalProps) {
  const nombreVisible = archivoNombre?.trim() || "Archivo adjunto";
  const [reintento, setReintento] = React.useState(0);
  const tipoInicial = detectarTipoArchivo(nombreVisible);
  const iconoCabecera =
    tipoInicial === "pdf" ? Pdf01Icon : tipoInicial === "imagen" ? Image01Icon : File01Icon;

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={nombreVisible}
      description={subtitulo || "Vista previa del archivo entregado"}
      icon={iconoCabecera}
      size="5xl"
    >
      {open && archivoUrl ? (
        <VisorArchivoContenido
          key={`${archivoUrl}-${reintento}`}
          archivoUrl={archivoUrl}
          nombreVisible={nombreVisible}
          onClose={() => onOpenChange(false)}
          onReintentar={() => setReintento((r) => r + 1)}
        />
      ) : null}
    </Modal>
  );
}

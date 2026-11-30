"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Download01Icon, Pdf01Icon, PrinterIcon, RefreshIcon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { obtenerLibretaPdfBlobUrl } from "../../api";

interface EstadoPdfLibreta {
  cargando: boolean;
  pdfUrl: string | null;
  error: string | null;
}

function nombreArchivoLibreta(bimestre: string, estudianteNombre?: string): string {
  const limpio = (texto: string) =>
    texto
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .toLowerCase();
  const partes = ["libreta", limpio(bimestre)];
  if (estudianteNombre) partes.push(limpio(estudianteNombre));
  return `${partes.filter(Boolean).join("-")}.pdf`;
}

function VisorLibretaContenido({
  libretaId,
  bimestre,
  estudianteNombre,
  onClose,
  onReintentar,
}: {
  libretaId: string;
  bimestre: string;
  estudianteNombre?: string;
  onClose: () => void;
  onReintentar: () => void;
}) {
  const [estado, setEstado] = React.useState<EstadoPdfLibreta>({
    cargando: true,
    pdfUrl: null,
    error: null,
  });
  const iframeRef = React.useRef<HTMLIFrameElement>(null);

  React.useEffect(() => {
    let activo = true;
    let urlActiva: string | null = null;

    obtenerLibretaPdfBlobUrl(libretaId)
      .then((url) => {
        if (!activo) {
          URL.revokeObjectURL(url);
          return;
        }
        urlActiva = url;
        setEstado({ cargando: false, pdfUrl: url, error: null });
      })
      .catch((err: unknown) => {
        if (!activo) return;
        setEstado({
          cargando: false,
          pdfUrl: null,
          error:
            err instanceof Error
              ? err.message
              : "No se pudo cargar el documento PDF de la libreta.",
        });
      });

    return () => {
      activo = false;
      if (urlActiva) {
        URL.revokeObjectURL(urlActiva);
      }
    };
  }, [libretaId]);

  const handleDescargar = () => {
    if (!estado.pdfUrl) return;
    const a = document.createElement("a");
    a.href = estado.pdfUrl;
    a.download = nombreArchivoLibreta(bimestre, estudianteNombre);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleImprimir = () => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.focus();
      iframeRef.current.contentWindow.print();
    }
  };

  return (
    <div className="space-y-4 py-1">
      {estado.cargando ? (
        <div className="bg-muted/20 flex h-[68vh] flex-col items-center justify-center gap-3 rounded-xl border">
          <Spinner />
          <p className="text-muted-foreground text-xs">Cargando libreta oficial del SIAGIE...</p>
        </div>
      ) : estado.error ? (
        <div className="bg-muted/20 flex h-[45vh] flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-6 text-center">
          <HugeiconsIcon icon={Pdf01Icon} size={32} className="text-muted-foreground" />
          <div className="space-y-1">
            <p className="text-sm font-semibold">No se pudo cargar la libreta</p>
            <p className="text-muted-foreground max-w-md text-xs">{estado.error}</p>
          </div>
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
        </div>
      ) : estado.pdfUrl ? (
        <iframe
          ref={iframeRef}
          src={estado.pdfUrl}
          title={`Libreta ${bimestre}`}
          className="h-[74vh] w-full rounded-xl border bg-white"
        />
      ) : null}

      <div className="border-border/60 flex flex-wrap items-center justify-end gap-2 border-t pt-3">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleImprimir}
          disabled={!estado.pdfUrl}
          className="gap-1.5"
        >
          <HugeiconsIcon icon={PrinterIcon} size={15} />
          Imprimir
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleDescargar}
          disabled={!estado.pdfUrl}
          className="gap-1.5"
        >
          <HugeiconsIcon icon={Download01Icon} size={15} />
          Descargar PDF
        </Button>
        <Button type="button" size="sm" onClick={onClose}>
          Cerrar
        </Button>
      </div>
    </div>
  );
}

export interface ModalVisorLibretaProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  libreta: {
    id: string;
    bimestre: string;
    estudianteNombre?: string;
  } | null;
}

export function ModalVisorLibreta({ open, onOpenChange, libreta }: ModalVisorLibretaProps) {
  const [reintento, setReintento] = React.useState(0);

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={libreta ? `Libreta SIAGIE · ${libreta.bimestre}` : "Libreta SIAGIE"}
      description={libreta?.estudianteNombre || "Documento oficial publicado por el colegio."}
      icon={Pdf01Icon}
      size="5xl"
    >
      {open && libreta ? (
        <VisorLibretaContenido
          key={`${libreta.id}-${reintento}`}
          libretaId={libreta.id}
          bimestre={libreta.bimestre}
          estudianteNombre={libreta.estudianteNombre}
          onClose={() => onOpenChange(false)}
          onReintentar={() => setReintento((r) => r + 1)}
        />
      ) : null}
    </Modal>
  );
}

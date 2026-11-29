"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CamaraModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCapturar: (archivo: File) => void;
  /** Alternativa cuando no hay cámara o no se dio permiso. */
  onElegirArchivo: () => void;
}

const SIN_CAMARA = "Este navegador no permite usar la cámara. Elija una foto guardada.";

function mensajeDeError(error: unknown): string {
  const nombre = error instanceof DOMException ? error.name : "";
  if (nombre === "NotAllowedError" || nombre === "SecurityError") {
    return "No se dio permiso para usar la cámara. Actívelo en el candado de la barra de direcciones y vuelva a intentar.";
  }
  if (nombre === "NotFoundError" || nombre === "OverconstrainedError") {
    return "No se encontró ninguna cámara en este equipo.";
  }
  if (nombre === "NotReadableError") {
    return "La cámara está en uso por otro programa. Ciérrelo y vuelva a intentar.";
  }
  return "No se pudo abrir la cámara.";
}

/** Se monta solo con la ventana abierta: al cerrarse, la cámara se apaga. */
function VistaCamara({
  onCapturar,
  onElegirArchivo,
  onCerrar,
}: {
  onCapturar: (archivo: File) => void;
  onElegirArchivo: () => void;
  onCerrar: () => void;
}) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const [lista, setLista] = React.useState(false);
  const [intento, setIntento] = React.useState(0);
  const [error, setError] = React.useState<string | null>(() =>
    typeof navigator !== "undefined" && !navigator.mediaDevices?.getUserMedia ? SIN_CAMARA : null,
  );

  React.useEffect(() => {
    if (!navigator.mediaDevices?.getUserMedia) return;
    let cancelado = false;
    let flujo: MediaStream | null = null;

    // El navegador pide aquí la autorización para usar la cámara
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then((nuevo) => {
        if (cancelado) {
          nuevo.getTracks().forEach((pista) => pista.stop());
          return;
        }
        flujo = nuevo;
        if (videoRef.current) videoRef.current.srcObject = nuevo;
      })
      .catch((e: unknown) => {
        if (!cancelado) setError(mensajeDeError(e));
      });

    return () => {
      cancelado = true;
      flujo?.getTracks().forEach((pista) => pista.stop());
    };
  }, [intento]);

  const capturar = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const lienzo = document.createElement("canvas");
    lienzo.width = video.videoWidth;
    lienzo.height = video.videoHeight;
    lienzo.getContext("2d")?.drawImage(video, 0, 0);
    lienzo.toBlob(
      (imagen) => {
        if (!imagen) {
          setError("No se pudo tomar la foto.");
          return;
        }
        onCapturar(new File([imagen], `foto-${Date.now()}.jpg`, { type: "image/jpeg" }));
        onCerrar();
      },
      "image/jpeg",
      0.85,
    );
  };

  return (
    <>
      {error ? (
        <p role="alert" className="text-destructive rounded-xl border border-dashed p-6 text-sm">
          {error}
        </p>
      ) : (
        <div className="bg-muted relative aspect-video overflow-hidden rounded-xl">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            onLoadedMetadata={() => setLista(true)}
            className="size-full object-contain"
            aria-label="Vista de la cámara"
          />
          {!lista && (
            <p className="text-muted-foreground absolute inset-0 flex items-center justify-center p-4 text-center text-sm">
              Acepte el permiso para usar la cámara…
            </p>
          )}
        </div>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCerrar}>
          Cancelar
        </Button>
        {error ? (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onCerrar();
                onElegirArchivo();
              }}
            >
              Elegir archivo
            </Button>
            {error !== SIN_CAMARA && (
              <Button
                type="button"
                onClick={() => {
                  setError(null);
                  setLista(false);
                  setIntento((n) => n + 1);
                }}
              >
                Reintentar
              </Button>
            )}
          </>
        ) : (
          <Button type="button" onClick={capturar} disabled={!lista}>
            Capturar foto
          </Button>
        )}
      </DialogFooter>
    </>
  );
}

export function CamaraModal({ open, onOpenChange, onCapturar, onElegirArchivo }: CamaraModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Tomar foto</DialogTitle>
          <DialogDescription>Enfoque la evidencia y pulse «Capturar foto».</DialogDescription>
        </DialogHeader>
        {open && (
          <VistaCamara
            onCapturar={onCapturar}
            onElegirArchivo={onElegirArchivo}
            onCerrar={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

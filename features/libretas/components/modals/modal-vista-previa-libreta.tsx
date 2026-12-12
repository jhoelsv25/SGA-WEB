"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { obtenerVistaPreviaLibretaPdf } from "../../api/libretas.api";

interface VistaPreviaLibretaProps {
  archivo: File;
  seccionId: string;
  periodoId: string;
}

function DocumentoVistaPrevia({ archivo, seccionId, periodoId }: VistaPreviaLibretaProps) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const solicitud = new AbortController();
    let urlActiva: string | undefined;
    obtenerVistaPreviaLibretaPdf(seccionId, periodoId, archivo, solicitud.signal)
      .then((pdf) => {
        if (solicitud.signal.aborted) return;
        urlActiva = URL.createObjectURL(pdf);
        setUrl(urlActiva);
      })
      .catch((causa: unknown) => {
        if (!solicitud.signal.aborted) {
          setError(causa instanceof Error ? causa.message : "No se pudo generar la vista previa.");
        }
      });
    return () => {
      solicitud.abort();
      if (urlActiva) URL.revokeObjectURL(urlActiva);
    };
  }, [archivo, seccionId, periodoId]);

  if (error)
    return (
      <p className="text-destructive p-4 text-sm" role="alert">
        {error}
      </p>
    );
  if (url)
    return (
      <iframe
        src={url}
        title="Texto y formato de la boleta"
        className="h-[74vh] w-full rounded-xl border bg-white"
      />
    );
  return (
    <div role="status" className="flex h-[50vh] items-center justify-center gap-3">
      <Spinner /> Generando vista previa…
    </div>
  );
}

interface ModalVistaPreviaLibretaProps {
  archivo?: File;
  estudiante?: string;
  seccionId: string;
  periodoId: string;
  cerrar: () => void;
}

export function ModalVistaPreviaLibreta({
  archivo,
  estudiante,
  seccionId,
  periodoId,
  cerrar,
}: ModalVistaPreviaLibretaProps) {
  return (
    <Modal
      open={Boolean(archivo)}
      onOpenChange={(abierto) => {
        if (!abierto) cerrar();
      }}
      title="Vista previa de la boleta"
      description={estudiante}
      size="5xl"
    >
      {archivo ? (
        <DocumentoVistaPrevia
          key={`${seccionId}:${periodoId}:${archivo.name}`}
          archivo={archivo}
          seccionId={seccionId}
          periodoId={periodoId}
        />
      ) : null}
    </Modal>
  );
}

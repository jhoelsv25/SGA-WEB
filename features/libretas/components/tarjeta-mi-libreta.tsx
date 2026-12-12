"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Calendar03Icon,
  Clock01Icon,
  Download01Icon,
  EyeIcon,
  Pdf01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Spinner } from "@/components/common/spinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { obtenerLibretaPdfBlobUrl } from "../api";
import { formatearFecha, tituloBimestre } from "../constants";
import type { MiLibreta } from "../types";

interface TarjetaMiLibretaProps {
  libreta: MiLibreta;
  onVer: (libreta: MiLibreta) => void;
}

function nombreDescarga(bimestre: string, estudianteNombre?: string): string {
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

export function TarjetaMiLibreta({ libreta, onVer }: TarjetaMiLibretaProps) {
  const [descargando, setDescargando] = React.useState(false);
  const titulo = tituloBimestre(libreta.bimestre);

  async function descargarPdf() {
    setDescargando(true);
    try {
      const url = await obtenerLibretaPdfBlobUrl(libreta.id);
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = nombreDescarga(titulo, libreta.estudianteNombre);
      document.body.appendChild(enlace);
      enlace.click();
      document.body.removeChild(enlace);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "No se pudo descargar la libreta.");
    } finally {
      setDescargando(false);
    }
  }

  return (
    <li className="border-border/70 bg-card hover:border-primary/40 flex flex-col overflow-hidden rounded-2xl border shadow-xs transition-all hover:shadow-md">
      {/* Cabecera visual */}
      <div
        className={`flex items-start justify-between gap-3 border-b px-5 py-4 ${
          libreta.disponible
            ? "from-primary/12 via-primary/5 border-border/60 bg-gradient-to-br to-transparent"
            : "bg-muted/25 border-border/50"
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
              libreta.disponible ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
            }`}
          >
            <HugeiconsIcon icon={libreta.disponible ? Pdf01Icon : Clock01Icon} className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
              Boleta oficial SIAGIE
            </p>
            <h3 className="text-foreground truncate text-base leading-tight font-bold">{titulo}</h3>
          </div>
        </div>

        <Badge variant={libreta.disponible ? "success" : "secondary"} className="shrink-0">
          {libreta.disponible ? "Disponible" : "Pendiente"}
        </Badge>
      </div>

      {/* Datos del estudiante y fecha */}
      <div className="flex-1 space-y-2.5 px-5 py-4 text-xs">
        <div className="flex items-center gap-2">
          <HugeiconsIcon icon={UserIcon} className="text-muted-foreground size-4 shrink-0" />
          <span className="text-foreground truncate font-semibold">{libreta.estudianteNombre}</span>
        </div>

        <div className="text-muted-foreground flex items-center gap-2">
          <HugeiconsIcon icon={Calendar03Icon} className="size-4 shrink-0" />
          <span>
            {libreta.disponible ? "Publicado · cierre " : "Fecha estimada "}
            <strong className="text-foreground font-mono font-medium">
              {formatearFecha(libreta.fechaLimite)}
            </strong>
          </span>
        </div>

        {libreta.mensaje ? (
          <p className="bg-muted/35 text-muted-foreground rounded-xl px-3 py-2 text-xs leading-relaxed">
            {libreta.mensaje}
          </p>
        ) : null}
      </div>

      {/* Acciones */}
      <div className="border-border/50 bg-muted/15 flex items-center gap-2 border-t px-5 py-3">
        {libreta.disponible ? (
          <>
            <Button
              type="button"
              size="sm"
              className="flex-1 gap-1.5 rounded-xl"
              onClick={() => onVer(libreta)}
            >
              <HugeiconsIcon icon={EyeIcon} className="size-4" />
              Ver boleta
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={descargando}
              className="gap-1.5 rounded-xl"
              onClick={() => void descargarPdf()}
            >
              {descargando ? (
                <Spinner className="size-3.5" />
              ) : (
                <HugeiconsIcon icon={Download01Icon} className="size-4" />
              )}
              PDF
            </Button>
          </>
        ) : (
          <p className="text-muted-foreground w-full text-center text-xs">
            Aún no publicada por la institución.
          </p>
        )}
      </div>
    </li>
  );
}

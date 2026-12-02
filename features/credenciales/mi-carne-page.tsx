"use client";

import * as React from "react";
import Image from "next/image";
import QRCode from "qrcode";
import { IdCardIcon, UserIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { PageHeader } from "@/components/common/page-header";
import { PageState } from "@/components/common/page-state";
import { Spinner } from "@/components/common/spinner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/formatters/date";
import { toast } from "@/lib/toast";
import { credencialesApi } from "./api/credenciales.api";
import { useMiCarneQuery } from "./hooks/use-credenciales";
import type { CarneDatos } from "./types/credenciales.types";

function useQr(codigo?: string) {
  const [qr, setQr] = React.useState<{ codigo: string; url: string } | null>(null);

  React.useEffect(() => {
    if (!codigo) return;
    let vivo = true;
    QRCode.toDataURL(codigo, {
      errorCorrectionLevel: "M",
      margin: 1,
      width: 360,
      color: { dark: "#111111", light: "#ffffff" },
    })
      .then((url) => {
        if (vivo) setQr({ codigo, url });
      })
      .catch(() => {
        if (vivo) setQr(null);
      });
    return () => {
      vivo = false;
    };
  }, [codigo]);

  if (!qr || qr.codigo !== codigo) return null;
  return qr.url;
}

function TarjetaCarne({ carne, qrUrl }: { carne: CarneDatos; qrUrl: string | null }) {
  const nombreColegio = carne.institucion?.nombre || "I.E. De Mujeres Nuestra Señora del Carmen";
  const distritoColegio = carne.institucion?.distrito || "Lircay";
  const iniciales = carne.nombreCompleto
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
  const esEstudiante = carne.tipoRol.toLowerCase() === "estudiante";

  return (
    <div className="border-border/80 bg-card relative flex w-full flex-col gap-4 overflow-hidden rounded-2xl border-2 p-5 shadow-xl">
      <div className="from-primary via-primary/80 absolute top-0 right-0 left-0 h-1.5 bg-linear-to-r to-amber-600" />

      <div className="border-border/60 flex items-center justify-between border-b pt-1 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-white p-0.5 shadow-xs dark:bg-slate-900">
            <Image
              src={carne.institucion?.logoUrl || "/logo.png"}
              alt="Logo institucional"
              width={32}
              height={32}
              className="h-8 w-8 object-contain"
            />
          </div>
          <div className="max-w-64">
            <h3 className="text-foreground line-clamp-2 text-xs font-black tracking-tight uppercase">
              {nombreColegio}
            </h3>
            <p className="text-muted-foreground text-[10px] font-medium tracking-wide uppercase">
              República del Perú · MINEDU
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className={`text-[9.5px] font-bold tracking-wider uppercase ${
            esEstudiante
              ? "border-primary/30 bg-primary/10 text-primary"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          }`}
        >
          {carne.tipoRol}
        </Badge>
      </div>

      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4">
        <div className="bg-muted border-primary/30 relative size-24 shrink-0 overflow-hidden rounded-xl border-2 shadow-xs">
          {carne.fotoUrl ? (
            <Avatar className="size-full rounded-none">
              <AvatarImage
                src={carne.fotoUrl}
                alt={carne.nombreCompleto}
                className="size-full rounded-none object-cover"
              />
              <AvatarFallback className="bg-primary text-primary-foreground rounded-none font-bold">
                {iniciales}
              </AvatarFallback>
            </Avatar>
          ) : (
            <div className="bg-primary/10 text-primary flex size-full items-center justify-center">
              <HugeiconsIcon icon={UserIcon} className="size-10" />
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <p className="text-foreground line-clamp-2 text-base leading-snug font-bold">
            {carne.nombreCompleto}
          </p>
          <p className="text-muted-foreground font-mono text-xs">
            <span className="uppercase">{carne.tipoDocumento}</span>:{" "}
            <strong className="text-foreground">{carne.numeroDocumento}</strong>
          </p>
          {carne.codigoInstitucional ? (
            <p className="text-muted-foreground text-xs font-medium">
              {esEstudiante ? "SIAGIE" : "Código"}:{" "}
              <span className="text-foreground font-mono font-semibold">
                {carne.codigoInstitucional}
              </span>
            </p>
          ) : null}
          {carne.gradoNombre && carne.seccionNombre ? (
            <p className="text-primary text-xs font-semibold">
              {carne.gradoNombre} · Sección {carne.seccionNombre}
            </p>
          ) : null}
          <div className="pt-0.5">
            <span className="text-muted-foreground block text-[10px] tracking-wider uppercase">
              Código de marcación
            </span>
            <span className="text-primary font-mono text-sm font-bold">
              {carne.codigoCredencial}
            </span>
          </div>
        </div>

        <div className="border-border/80 flex items-center justify-center rounded-xl border bg-white p-2 shadow-xs">
          {qrUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrUrl}
              alt={`QR de ${carne.nombreCompleto}`}
              className="size-32 object-contain"
            />
          ) : (
            <div className="flex size-32 items-center justify-center">
              <Spinner className="text-muted-foreground size-5" />
            </div>
          )}
        </div>
      </div>

      <div className="border-border/40 text-muted-foreground flex items-center justify-between border-t pt-2 text-[11px]">
        <span>{distritoColegio} · Angaraes · Huancavelica</span>
        <span className="font-mono">Emisión: {formatDate(carne.emitidaEn)}</span>
      </div>
    </div>
  );
}

export function MiCarnePage() {
  const consulta = useMiCarneQuery();
  const { data: carne, isLoading, error, refetch } = consulta;
  const sinCarne = consulta.isError && error?.statusCode === 404;
  const qrUrl = useQr(carne?.codigoCredencial);
  const [descargando, setDescargando] = React.useState(false);

  const descargar = async () => {
    if (!carne) return;
    try {
      setDescargando(true);
      await credencialesApi.descargarCarnePdf(
        carne.personaId,
        `carnet-${carne.codigoCredencial}.pdf`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo descargar el carnet.");
    } finally {
      setDescargando(false);
    }
  };

  return (
    <div className="animate-in fade-in-50 flex flex-col gap-6 duration-300">
      <PageHeader
        title="Mi carnet"
        description="Su carnet institucional. Acerque el código al lector del kiosko para marcar."
        icon={IdCardIcon}
        breadcrumbs={[{ label: "Inicio", href: "/admin/dashboard" }, { label: "Mi carnet" }]}
      />

      <PageState
        isLoading={isLoading}
        isError={consulta.isError && !sinCarne}
        error={error}
        onRetry={() => void refetch()}
        errorTitle="No se pudo mostrar su carnet"
        isEmpty={sinCarne}
        empty={{
          title: "Esta cuenta no tiene carnet",
          description:
            "El carnet es el de cada docente o estudiante. Esta cuenta de administración no tiene uno emitido.",
          icon: IdCardIcon,
        }}
      >
        {carne ? (
          <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-5">
            <TarjetaCarne carne={carne} qrUrl={qrUrl} />
            <p className="text-muted-foreground text-center text-sm">
              Acerque este carnet al lector. El kiosko lee el código sin PIN.
            </p>

            <Button
              type="button"
              variant="outline"
              onClick={() => void descargar()}
              disabled={descargando}
              className="gap-1.5"
            >
              <HugeiconsIcon icon={IdCardIcon} className="size-4" />
              {descargando ? "Generando PDF..." : "Descargar carnet PDF"}
            </Button>
          </div>
        ) : null}
      </PageState>
    </div>
  );
}

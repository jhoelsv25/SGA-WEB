"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  Attachment01Icon,
  ChartColumnIcon,
  Comment01Icon,
  Delete02Icon,
  Link01Icon,
  LockIcon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/common/empty-state";
import { PageState } from "@/components/common/page-state";
import { Spinner } from "@/components/common/spinner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { toast } from "@/lib/toast";
import { useSession } from "@/features/auth";
import {
  ACCEPT_ADJUNTO_INTERACCION,
  MAX_ADJUNTOS_PUBLICACION_MURO,
  MAX_ARCHIVOS_PUBLICACION_MURO,
  MENSAJES_VALIDACION,
} from "../../consts";
import { esFormatoAdjuntoValido, esTamanoValido } from "../../utils";
import { useChatSocket, useCrearPublicacionMuro, usePublicacionesMuro } from "../../hooks";
import {
  OcultarContenidoModal,
  type OcultarContenidoTarget,
} from "../modals/ocultar-contenido-modal";
import { ComposerEncuestaMuro, PublicacionCard, type BorradorEncuesta } from "./muro";

export function MuroTab({
  cursoSeccionId,
  puedeAdministrar,
  anioCerrado,
  soloLectura = false,
  publicacionIdInicial,
}: {
  cursoSeccionId: string;
  puedeAdministrar: boolean;
  anioCerrado: boolean;
  soloLectura?: boolean;
  publicacionIdInicial?: string;
}) {
  const session = useSession();
  const usuarioActualId = session.data?.user?.id;

  // Mantiene el muro sincronizado en tiempo real por Socket.IO (publicaciones y comentarios)
  useChatSocket(cursoSeccionId);

  const {
    data: publicaciones = [],
    isLoading,
    isError,
    error,
    refetch,
  } = usePublicacionesMuro(cursoSeccionId);

  const crearPub = useCrearPublicacionMuro(cursoSeccionId);

  const [texto, setTexto] = React.useState("");
  const [archivos, setArchivos] = React.useState<File[]>([]);
  const [enlaces, setEnlaces] = React.useState<string[]>([]);
  const [enlaceInput, setEnlaceInput] = React.useState("");
  const [mostrarEnlace, setMostrarEnlace] = React.useState(false);
  const [encuesta, setEncuesta] = React.useState<BorradorEncuesta | null>(null);
  const [targetModeracion, setTargetModeracion] = React.useState<OcultarContenidoTarget | null>(
    null,
  );

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const handleArchivosChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const seleccionados = Array.from(e.target.files ?? []);
    if (seleccionados.length === 0) return;

    const validos: File[] = [];
    for (const file of seleccionados) {
      if (!esFormatoAdjuntoValido(file)) {
        toast.error(`${file.name}: ${MENSAJES_VALIDACION.FORMATO_NO_PERMITIDO}`);
        continue;
      }
      if (!esTamanoValido(file)) {
        toast.error(`${file.name}: ${MENSAJES_VALIDACION.ADJUNTO_PESADO}`);
        continue;
      }
      validos.push(file);
    }

    setArchivos((prev) => {
      const combinados = [...prev, ...validos];
      if (combinados.length > MAX_ARCHIVOS_PUBLICACION_MURO) {
        toast.error(`Solo se pueden adjuntar hasta ${MAX_ARCHIVOS_PUBLICACION_MURO} archivos.`);
        return combinados.slice(0, MAX_ARCHIVOS_PUBLICACION_MURO);
      }
      return combinados;
    });
    e.target.value = "";
  };

  const agregarEnlace = () => {
    const limpio = enlaceInput.trim();
    if (!limpio) return;
    if (!/^https?:\/\//i.test(limpio)) {
      toast.error("El enlace debe empezar con http:// o https://");
      return;
    }
    if (archivos.length + enlaces.length >= MAX_ADJUNTOS_PUBLICACION_MURO) {
      toast.error(`Máximo ${MAX_ADJUNTOS_PUBLICACION_MURO} adjuntos por publicación.`);
      return;
    }
    if (!enlaces.includes(limpio)) {
      setEnlaces((prev) => [...prev, limpio]);
    }
    setEnlaceInput("");
  };

  const handlePublicar = (e: React.FormEvent) => {
    e.preventDefault();
    if (anioCerrado) {
      toast.error(MENSAJES_VALIDACION.ANIO_CERRADO);
      return;
    }

    const contenidoLimpio = texto.trim();
    const enlacesFinales = [...enlaces];
    const enlacePendiente = enlaceInput.trim();
    if (enlacePendiente) {
      if (!/^https?:\/\//i.test(enlacePendiente)) {
        toast.error("El enlace debe empezar con http:// o https://");
        return;
      }
      if (!enlacesFinales.includes(enlacePendiente)) {
        enlacesFinales.push(enlacePendiente);
      }
    }

    let encuestaPayload: { pregunta: string; opciones: string[] } | undefined;
    if (encuesta) {
      const preguntaLimpia = encuesta.pregunta.trim();
      const opcionesLimpias = Array.from(
        new Set(encuesta.opciones.map((o) => o.trim()).filter((o) => o.length > 0)),
      );
      if (preguntaLimpia.length < 3) {
        toast.error("La pregunta de la encuesta debe tener al menos 3 caracteres.");
        return;
      }
      if (opcionesLimpias.length < 2) {
        toast.error("La encuesta debe tener al menos 2 opciones distintas.");
        return;
      }
      encuestaPayload = { pregunta: preguntaLimpia, opciones: opcionesLimpias };
    }

    if (
      !contenidoLimpio &&
      archivos.length === 0 &&
      enlacesFinales.length === 0 &&
      !encuestaPayload
    ) {
      toast.error(MENSAJES_VALIDACION.VACIO);
      return;
    }

    crearPub.mutate(
      {
        payload: {
          contenido: contenidoLimpio,
          enlacesAdjuntos: enlacesFinales.length > 0 ? enlacesFinales : undefined,
          encuesta: encuestaPayload,
        },
        archivos,
      },
      {
        onSuccess: () => {
          setTexto("");
          setArchivos([]);
          setEnlaces([]);
          setEnlaceInput("");
          setMostrarEnlace(false);
          setEncuesta(null);
          if (fileInputRef.current) fileInputRef.current.value = "";
        },
      },
    );
  };

  // Separar y ordenar publicaciones: fijadas primero, luego por fecha descendente
  const publicacionesOrdenadas = React.useMemo(() => {
    return [...publicaciones].sort((a, b) => {
      if (a.fijada && !b.fijada) return -1;
      if (!a.fijada && b.fijada) return 1;
      return new Date(b.creadoEn).getTime() - new Date(a.creadoEn).getTime();
    });
  }, [publicaciones]);

  return (
    <div className="space-y-6">
      {/* Alerta de Año Escolar Cerrado (CP-RF017-19) */}
      {anioCerrado && (
        <Alert className="border-warning/40 bg-warning/10">
          <HugeiconsIcon icon={LockIcon} size={18} className="text-warning" />
          <AlertTitle className="text-sm font-semibold">Año escolar cerrado</AlertTitle>
          <AlertDescription className="text-xs">
            {MENSAJES_VALIDACION.ANIO_CERRADO}
          </AlertDescription>
        </Alert>
      )}

      {/* Compositor de publicación */}
      {!anioCerrado && !soloLectura && (
        <form
          onSubmit={handlePublicar}
          className="bg-card space-y-3 rounded-xl border p-4 shadow-2xs"
        >
          <Textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Comparte una duda, aviso, video o recurso con el curso..."
            rows={3}
            className="resize-none text-sm"
            disabled={crearPub.isPending}
          />

          {/* Chips de archivos y enlaces agregados */}
          {(archivos.length > 0 || enlaces.length > 0) && (
            <div className="flex flex-wrap gap-1.5">
              {archivos.map((file, idx) => (
                <div
                  key={`${file.name}-${idx}`}
                  className="bg-muted flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs"
                >
                  <HugeiconsIcon icon={Attachment01Icon} size={12} className="text-primary" />
                  <span className="max-w-44 truncate">{file.name}</span>
                  <button
                    type="button"
                    onClick={() => setArchivos((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-muted-foreground hover:text-destructive"
                    aria-label={`Quitar ${file.name}`}
                  >
                    <HugeiconsIcon icon={Delete02Icon} size={12} />
                  </button>
                </div>
              ))}
              {enlaces.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="bg-primary/10 border-primary/20 flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs"
                >
                  <HugeiconsIcon icon={Link01Icon} size={12} className="text-primary" />
                  <span className="max-w-52 truncate">{url}</span>
                  <button
                    type="button"
                    onClick={() => setEnlaces((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-muted-foreground hover:text-destructive"
                    aria-label="Quitar enlace"
                  >
                    <HugeiconsIcon icon={Delete02Icon} size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="file"
                multiple
                ref={fileInputRef}
                accept={ACCEPT_ADJUNTO_INTERACCION}
                className="hidden"
                onChange={handleArchivosChange}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 text-xs"
                onClick={() => fileInputRef.current?.click()}
                disabled={crearPub.isPending || archivos.length >= MAX_ARCHIVOS_PUBLICACION_MURO}
              >
                <HugeiconsIcon icon={Attachment01Icon} size={14} />
                Adjuntar archivos ({archivos.length}/{MAX_ARCHIVOS_PUBLICACION_MURO})
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 gap-1 text-xs"
                onClick={() => setMostrarEnlace(!mostrarEnlace)}
                disabled={crearPub.isPending}
              >
                <HugeiconsIcon icon={Link01Icon} size={14} />
                {mostrarEnlace ? "Ocultar enlace" : "Adjuntar enlaces / videos"}
              </Button>

              <Button
                type="button"
                variant={encuesta ? "secondary" : "ghost"}
                size="sm"
                className="h-8 gap-1 text-xs"
                onClick={() =>
                  setEncuesta((prev) => (prev ? null : { pregunta: "", opciones: ["", ""] }))
                }
                disabled={crearPub.isPending}
              >
                <HugeiconsIcon icon={ChartColumnIcon} size={14} />
                {encuesta ? "Quitar encuesta" : "Encuesta"}
              </Button>
            </div>

            <Button
              type="submit"
              size="sm"
              className="h-8 gap-1.5 px-4 text-xs"
              disabled={crearPub.isPending}
            >
              {crearPub.isPending && <Spinner className="size-3" />}
              Publicar en el muro
            </Button>
          </div>

          {encuesta && (
            <ComposerEncuestaMuro
              encuesta={encuesta}
              disabled={crearPub.isPending}
              onChange={setEncuesta}
              onQuitar={() => setEncuesta(null)}
            />
          )}

          {mostrarEnlace && (
            <div className="flex items-center gap-2">
              <Input
                type="url"
                placeholder="Pega un enlace de YouTube, Google Drive o página web y pulsa Añadir..."
                value={enlaceInput}
                onChange={(e) => setEnlaceInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    agregarEnlace();
                  }
                }}
                className="h-8 text-xs"
                disabled={crearPub.isPending}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 shrink-0 gap-1 text-xs"
                onClick={agregarEnlace}
                disabled={crearPub.isPending || !enlaceInput.trim()}
              >
                <HugeiconsIcon icon={Add01Icon} size={13} />
                Añadir
              </Button>
            </div>
          )}
        </form>
      )}

      {/* Lista de Publicaciones */}
      <PageState
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => void refetch()}
        errorTitle="No se pudo cargar el muro del curso"
      >
        {publicacionesOrdenadas.length === 0 ? (
          <EmptyState
            title="Aún no hay publicaciones en el muro"
            description="Sé el primero en iniciar una conversación, compartir una duda o publicar un aviso."
            icon={Comment01Icon}
          />
        ) : (
          <div className="space-y-4">
            {publicacionesOrdenadas.map((pub) => (
              <PublicacionCard
                key={pub.id}
                pub={pub}
                cursoSeccionId={cursoSeccionId}
                puedeAdministrar={puedeAdministrar}
                anioCerrado={anioCerrado}
                usuarioActualId={usuarioActualId}
                resaltarPublicacion={Boolean(
                  publicacionIdInicial && pub.id === publicacionIdInicial,
                )}
                onOcultar={setTargetModeracion}
              />
            ))}
          </div>
        )}
      </PageState>

      {/* Modal de confirmación con motivo para ocultar por moderación */}
      <OcultarContenidoModal
        open={Boolean(targetModeracion)}
        onOpenChange={(open) => !open && setTargetModeracion(null)}
        target={targetModeracion}
        cursoSeccionId={cursoSeccionId}
      />
    </div>
  );
}

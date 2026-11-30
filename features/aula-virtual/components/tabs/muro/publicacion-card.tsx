"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  Attachment01Icon,
  Cancel01Icon,
  Comment01Icon,
  FileEditIcon,
  Link01Icon,
  Pin02Icon,
  PinOffIcon,
  ShieldAlertIcon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/common/status-badge";
import { UserAvatar } from "@/components/common/user-avatar";
import { Spinner } from "@/components/common/spinner";
import { toast } from "@/lib/toast";
import {
  ACCEPT_ADJUNTO_INTERACCION,
  MAX_ADJUNTOS_PUBLICACION_MURO,
  MAX_ARCHIVOS_PUBLICACION_MURO,
  MENSAJES_VALIDACION,
} from "../../../consts";
import {
  esFormatoAdjuntoValido,
  esTamanoValido,
  formatearFechaHora,
  nombreDeAdjunto,
  sePuedeEditar,
} from "../../../utils";
import { useEditarPublicacionMuro, useFijarPublicacionMuro } from "../../../hooks";
import type { AdjuntoPublicacion, PublicacionMuro } from "../../../types";
import type { OcultarContenidoTarget } from "../../modals/ocultar-contenido-modal";
import { AdjuntosPublicacion, normalizarAdjuntosPublicacion } from "./adjuntos-publicacion";
import { ComentariosSeccion } from "./comentarios-seccion";
import { EncuestaMuroCard } from "./encuesta-muro-card";

interface PublicacionCardProps {
  pub: PublicacionMuro;
  cursoSeccionId: string;
  puedeAdministrar: boolean;
  anioCerrado: boolean;
  usuarioActualId?: string;
  resaltarPublicacion?: boolean;
  onOcultar: (target: OcultarContenidoTarget) => void;
}

export function PublicacionCard({
  pub,
  cursoSeccionId,
  puedeAdministrar,
  anioCerrado,
  usuarioActualId,
  resaltarPublicacion = false,
  onOcultar,
}: PublicacionCardProps) {
  const cardRef = React.useRef<HTMLDivElement | null>(null);
  const [expandirManual, setExpandirManual] = React.useState<boolean | null>(null);
  const expandirComentarios = expandirManual ?? resaltarPublicacion;

  const [estaEditando, setEstaEditando] = React.useState(false);
  const [textoEditado, setTextoEditado] = React.useState(pub.contenido);
  const [adjuntosConservados, setAdjuntosConservados] = React.useState<AdjuntoPublicacion[]>([]);
  const [archivosNuevos, setArchivosNuevos] = React.useState<File[]>([]);
  const [enlacesNuevos, setEnlacesNuevos] = React.useState<string[]>([]);
  const [enlaceInput, setEnlaceInput] = React.useState("");
  const [mostrarEnlace, setMostrarEnlace] = React.useState(false);

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const fijar = useFijarPublicacionMuro(cursoSeccionId);
  const editar = useEditarPublicacionMuro(cursoSeccionId);

  React.useEffect(() => {
    if (resaltarPublicacion && cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [resaltarPublicacion]);

  const esAutor = Boolean(usuarioActualId && pub.autorId === usuarioActualId);
  const plazoValido = sePuedeEditar(pub.creadoEn);
  const puedeEditar = esAutor && !anioCerrado && plazoValido;

  const handleIniciarEdicion = () => {
    if (!sePuedeEditar(pub.creadoEn)) {
      toast.error(MENSAJES_VALIDACION.EDICION_FUERA_DE_PLAZO);
      return;
    }
    setTextoEditado(pub.contenido);
    setAdjuntosConservados(normalizarAdjuntosPublicacion(pub.adjuntos, pub.adjuntoUrl));
    setArchivosNuevos([]);
    setEnlacesNuevos([]);
    setEnlaceInput("");
    setMostrarEnlace(false);
    setEstaEditando(true);
  };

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

    setArchivosNuevos((prev) => {
      const combinados = [...prev, ...validos];
      if (combinados.length > MAX_ARCHIVOS_PUBLICACION_MURO) {
        toast.error(`Máximo ${MAX_ARCHIVOS_PUBLICACION_MURO} archivos nuevos por edición.`);
        return combinados.slice(0, MAX_ARCHIVOS_PUBLICACION_MURO);
      }
      return combinados;
    });
    e.target.value = "";
  };

  const agregarEnlaceEdit = () => {
    const limpio = enlaceInput.trim();
    if (!limpio) return;
    if (!/^https?:\/\//i.test(limpio)) {
      toast.error("El enlace debe empezar con http:// o https://");
      return;
    }
    if (
      adjuntosConservados.length + archivosNuevos.length + enlacesNuevos.length >=
      MAX_ADJUNTOS_PUBLICACION_MURO
    ) {
      toast.error(`Máximo ${MAX_ADJUNTOS_PUBLICACION_MURO} adjuntos por publicación.`);
      return;
    }
    if (!enlacesNuevos.includes(limpio)) {
      setEnlacesNuevos((prev) => [...prev, limpio]);
    }
    setEnlaceInput("");
  };

  const handleGuardarEdicion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sePuedeEditar(pub.creadoEn)) {
      toast.error(MENSAJES_VALIDACION.EDICION_FUERA_DE_PLAZO);
      setEstaEditando(false);
      return;
    }
    const texto = textoEditado.trim();
    const pendienteEnlace = enlaceInput.trim();
    const todosLosEnlaces = [...enlacesNuevos];
    if (pendienteEnlace) {
      if (!/^https?:\/\//i.test(pendienteEnlace)) {
        toast.error("El enlace debe empezar con http:// o https://");
        return;
      }
      if (!todosLosEnlaces.includes(pendienteEnlace)) {
        todosLosEnlaces.push(pendienteEnlace);
      }
    }

    const totalAdjuntos =
      adjuntosConservados.length + archivosNuevos.length + todosLosEnlaces.length;
    if (!texto && totalAdjuntos === 0) {
      toast.error(MENSAJES_VALIDACION.VACIO);
      return;
    }

    editar.mutate(
      {
        id: pub.id,
        payload: {
          contenido: texto,
          adjuntosConservados,
          enlacesAdjuntos: todosLosEnlaces,
        },
        archivos: archivosNuevos,
      },
      {
        onSuccess: () => {
          setEstaEditando(false);
          setArchivosNuevos([]);
          setEnlacesNuevos([]);
          setEnlaceInput("");
        },
      },
    );
  };

  const handleToggleFijar = () => {
    if (!puedeAdministrar) return;
    fijar.mutate({ id: pub.id, fijada: !pub.fijada });
  };

  return (
    <div
      ref={cardRef}
      className={`rounded-xl border p-4 transition-all duration-200 ${
        resaltarPublicacion
          ? "border-primary ring-primary/25 bg-primary/3 ring-2"
          : pub.fijada
            ? "border-primary/50 bg-primary/3 shadow-xs"
            : "border-border bg-card shadow-2xs"
      }`}
    >
      {/* Banner de fijado */}
      {pub.fijada && (
        <div className="text-primary mb-3 flex items-center gap-1.5 text-xs font-semibold">
          <HugeiconsIcon icon={Pin02Icon} size={15} />
          <span>Fijada por el docente</span>
        </div>
      )}

      {/* Cabecera del post */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <UserAvatar name={pub.autorNombre} className="size-9" />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-foreground text-sm font-semibold">{pub.autorNombre}</span>
              {pub.autorRol && (
                <StatusBadge
                  tone={pub.autorRol === "docente" ? "brand" : "neutral"}
                  className="text-xs"
                >
                  {pub.autorRol === "docente" ? "Docente" : "Estudiante"}
                </StatusBadge>
              )}
            </div>
            <p className="text-muted-foreground text-xs">
              {formatearFechaHora(pub.creadoEn)}
              {pub.actualizadoEn && pub.actualizadoEn !== pub.creadoEn && " · (editado)"}
            </p>
          </div>
        </div>

        {/* Acciones principales */}
        <div className="flex items-center gap-1.5">
          {puedeAdministrar && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 px-2.5 text-xs"
              onClick={handleToggleFijar}
              disabled={fijar.isPending}
            >
              <HugeiconsIcon
                icon={pub.fijada ? PinOffIcon : Pin02Icon}
                size={14}
                className={pub.fijada ? "text-primary" : ""}
              />
              {pub.fijada ? "Desfijar" : "Fijar"}
            </Button>
          )}

          {esAutor && !estaEditando && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground h-8 gap-1 px-2.5 text-xs"
              disabled={!puedeEditar}
              onClick={handleIniciarEdicion}
            >
              <HugeiconsIcon icon={FileEditIcon} size={14} />
              Editar
            </Button>
          )}

          {puedeAdministrar && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-destructive hover:bg-destructive/10 h-8 gap-1 px-2 text-xs"
              onClick={() =>
                onOcultar({
                  tipo: "publicacion",
                  id: pub.id,
                  descripcion: pub.contenido || "Publicación con adjunto",
                })
              }
            >
              <HugeiconsIcon icon={ShieldAlertIcon} size={14} />
              Ocultar
            </Button>
          )}
        </div>
      </div>

      {/* Contenido / Edición */}
      {estaEditando ? (
        <form onSubmit={handleGuardarEdicion} className="mt-3 space-y-3">
          <Textarea
            value={textoEditado}
            onChange={(e) => setTextoEditado(e.target.value)}
            rows={3}
            className="text-sm"
            disabled={editar.isPending}
          />

          {/* Chips de adjuntos actuales + nuevos */}
          {(adjuntosConservados.length > 0 ||
            archivosNuevos.length > 0 ||
            enlacesNuevos.length > 0) && (
            <div className="flex flex-wrap gap-1.5">
              {adjuntosConservados.map((adj, idx) => (
                <span
                  key={`cons-${adj.url}-${idx}`}
                  className="bg-muted inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs"
                >
                  <HugeiconsIcon
                    icon={adj.tipo === "enlace" ? Link01Icon : Attachment01Icon}
                    size={12}
                    className="text-primary shrink-0"
                  />
                  <span className="max-w-48 truncate">
                    {adj.nombre || nombreDeAdjunto(adj.url)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setAdjuntosConservados((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-muted-foreground hover:text-destructive"
                    aria-label="Quitar adjunto"
                  >
                    <HugeiconsIcon icon={Cancel01Icon} size={12} />
                  </button>
                </span>
              ))}
              {archivosNuevos.map((file, idx) => (
                <span
                  key={`file-${file.name}-${idx}`}
                  className="bg-primary/10 border-primary/20 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs"
                >
                  <HugeiconsIcon icon={Attachment01Icon} size={12} className="text-primary" />
                  <span className="max-w-44 truncate">{file.name}</span>
                  <button
                    type="button"
                    onClick={() => setArchivosNuevos((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-muted-foreground hover:text-destructive"
                    aria-label="Quitar archivo"
                  >
                    <HugeiconsIcon icon={Cancel01Icon} size={12} />
                  </button>
                </span>
              ))}
              {enlacesNuevos.map((url, idx) => (
                <span
                  key={`link-${url}-${idx}`}
                  className="bg-primary/10 border-primary/20 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs"
                >
                  <HugeiconsIcon icon={Link01Icon} size={12} className="text-primary" />
                  <span className="max-w-48 truncate">{url}</span>
                  <button
                    type="button"
                    onClick={() => setEnlacesNuevos((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-muted-foreground hover:text-destructive"
                    aria-label="Quitar enlace"
                  >
                    <HugeiconsIcon icon={Cancel01Icon} size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="file"
              multiple
              accept={ACCEPT_ADJUNTO_INTERACCION}
              ref={fileInputRef}
              className="hidden"
              onChange={handleArchivosChange}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 text-xs"
              onClick={() => fileInputRef.current?.click()}
              disabled={editar.isPending}
            >
              <HugeiconsIcon icon={Attachment01Icon} size={14} />
              Agregar archivos
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 gap-1 text-xs"
              onClick={() => setMostrarEnlace(!mostrarEnlace)}
            >
              <HugeiconsIcon icon={Link01Icon} size={14} />
              Agregar enlace
            </Button>
          </div>

          {mostrarEnlace && (
            <div className="flex items-center gap-2">
              <Input
                type="url"
                placeholder="https://www.youtube.com/watch?v=... o cualquier enlace"
                value={enlaceInput}
                onChange={(e) => setEnlaceInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    agregarEnlaceEdit();
                  }
                }}
                className="h-8 text-xs"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 shrink-0 gap-1 text-xs"
                onClick={agregarEnlaceEdit}
              >
                <HugeiconsIcon icon={Add01Icon} size={13} />
                Añadir
              </Button>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs"
              onClick={() => setEstaEditando(false)}
              disabled={editar.isPending}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              className="h-8 gap-1.5 text-xs"
              disabled={editar.isPending}
            >
              {editar.isPending && <Spinner className="size-3" />}
              Guardar cambios
            </Button>
          </div>
        </form>
      ) : (
        <div className="mt-3 space-y-3">
          {pub.contenido ? (
            <p className="text-foreground text-sm leading-relaxed whitespace-pre-wrap">
              {pub.contenido}
            </p>
          ) : null}

          <AdjuntosPublicacion
            adjuntos={pub.adjuntos}
            adjuntoUrl={pub.adjuntoUrl}
            autorNombre={pub.autorNombre}
          />

          {pub.encuesta && (
            <EncuestaMuroCard
              publicacionId={pub.id}
              cursoSeccionId={cursoSeccionId}
              encuesta={pub.encuesta}
              puedeAdministrar={puedeAdministrar}
              anioCerrado={anioCerrado}
            />
          )}
        </div>
      )}

      {/* Barra de comentarios */}
      <div className="mt-4 flex items-center justify-between border-t pt-2 text-xs">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-foreground h-7 gap-1.5 px-2"
          onClick={() => setExpandirManual(!expandirComentarios)}
        >
          <HugeiconsIcon icon={Comment01Icon} size={14} />
          <span>
            {expandirComentarios
              ? "Ocultar comentarios"
              : `Comentarios (${pub.comentariosCount ?? 0})`}
          </span>
        </Button>
      </div>

      {/* Sección desplegable de comentarios */}
      {expandirComentarios && (
        <ComentariosSeccion
          publicacionId={pub.id}
          cursoSeccionId={cursoSeccionId}
          puedeAdministrar={puedeAdministrar}
          anioCerrado={anioCerrado}
          usuarioActualId={usuarioActualId}
          onOcultar={onOcultar}
        />
      )}
    </div>
  );
}

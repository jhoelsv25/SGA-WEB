"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  guardarAvisoPortal,
  listarAvisosPortal,
  type AvisoPortalEditable,
  type DatosAvisoPortal,
} from "@/features/portal/api/avisos";
import { fechaEnColegio } from "@/lib/formatters/date";
import { toast } from "@/lib/toast";

const claveAvisos = ["institucion", "avisos-portal"];
const imagenes = [
  ["/assets/portada/slide-1.jpg", "Fachada del colegio"],
  ["/assets/portada/slide-2.jpg", "Patio del colegio"],
  ["/assets/portada/futbol-c-slide.jpg", "Actividad deportiva"],
  ["/assets/portada/noticia-1.jpg", "Foto institucional 1"],
  ["/assets/portada/noticia-2.jpg", "Foto institucional 2"],
] as const;

function textoOpcional(formulario: FormData, nombre: string) {
  return String(formulario.get(nombre) ?? "").trim() || null;
}

function FormularioAviso({
  aviso,
  guardar,
  guardando,
}: {
  aviso?: AvisoPortalEditable;
  guardar: (datos: DatosAvisoPortal) => void;
  guardando: boolean;
}) {
  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = new FormData(evento.currentTarget);
    const puntos = String(formulario.get("puntos") ?? "")
      .split("\n")
      .map((punto) => punto.trim())
      .filter(Boolean);
    if (puntos.length > 8 || puntos.some((punto) => punto.length > 300)) {
      toast.error("Usa hasta 8 puntos de 300 caracteres cada uno.");
      return;
    }

    guardar({
      etiqueta: String(formulario.get("etiqueta") ?? "").trim(),
      titulo: String(formulario.get("titulo") ?? "").trim(),
      mensaje: String(formulario.get("mensaje") ?? "").trim(),
      subtitulo: textoOpcional(formulario, "subtitulo"),
      puntos,
      nota: textoOpcional(formulario, "nota"),
      mostrarContacto: formulario.has("mostrarContacto"),
      imagen: textoOpcional(formulario, "imagen"),
      accionTexto: textoOpcional(formulario, "accionTexto"),
      accionUrl: textoOpcional(formulario, "accionUrl"),
      desde: String(formulario.get("desde") ?? ""),
      hasta: textoOpcional(formulario, "hasta"),
      activo: formulario.has("activo"),
    });
  }

  return (
    <form onSubmit={enviar}>
      <fieldset disabled={guardando} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="aviso-etiqueta">Etiqueta</Label>
            <Input
              id="aviso-etiqueta"
              name="etiqueta"
              required
              maxLength={80}
              defaultValue={aviso?.etiqueta ?? "Aviso importante"}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="aviso-titulo">Título</Label>
            <Input
              id="aviso-titulo"
              name="titulo"
              required
              maxLength={160}
              defaultValue={aviso?.titulo}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="aviso-mensaje">Mensaje</Label>
          <Textarea
            id="aviso-mensaje"
            name="mensaje"
            required
            maxLength={1800}
            defaultValue={aviso?.mensaje}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="aviso-subtitulo">Título de la lista</Label>
          <Input
            id="aviso-subtitulo"
            name="subtitulo"
            maxLength={120}
            defaultValue={aviso?.subtitulo ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="aviso-puntos">Puntos del aviso</Label>
          <Textarea
            id="aviso-puntos"
            name="puntos"
            rows={3}
            placeholder="Un punto por línea"
            defaultValue={aviso?.puntos.join("\n")}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="aviso-nota">Nota adicional</Label>
          <Textarea
            id="aviso-nota"
            name="nota"
            rows={2}
            maxLength={500}
            defaultValue={aviso?.nota ?? ""}
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="mostrarContacto" defaultChecked={aviso?.mostrarContacto} />
          Mostrar el teléfono y el horario de atención
        </label>
        <div className="space-y-1.5">
          <Label htmlFor="aviso-imagen">Imagen de portada</Label>
          <select
            id="aviso-imagen"
            name="imagen"
            className="bg-background flex h-9 w-full rounded-md border px-3 text-sm"
            defaultValue={aviso?.imagen ?? ""}
          >
            <option value="">Imagen habitual del portal</option>
            {imagenes.map(([valor, etiqueta]) => (
              <option key={valor} value={valor}>
                {etiqueta}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="aviso-accion-texto">Texto del botón</Label>
            <Input
              id="aviso-accion-texto"
              name="accionTexto"
              maxLength={80}
              defaultValue={aviso?.accionTexto ?? ""}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="aviso-accion-url">Enlace del botón</Label>
            <Input
              id="aviso-accion-url"
              name="accionUrl"
              maxLength={500}
              placeholder="/login o https://…"
              defaultValue={aviso?.accionUrl ?? ""}
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="aviso-desde">Visible desde</Label>
            <Input
              id="aviso-desde"
              name="desde"
              type="date"
              required
              defaultValue={aviso?.desde ?? fechaEnColegio()}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="aviso-hasta">Visible hasta</Label>
            <Input id="aviso-hasta" name="hasta" type="date" defaultValue={aviso?.hasta ?? ""} />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="activo" defaultChecked={aviso?.activo} />
          Activar el aviso según las fechas indicadas
        </label>
        <Button type="submit" disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar aviso"}
        </Button>
      </fieldset>
    </form>
  );
}

export function AvisosPortalPanel() {
  const [seleccion, setSeleccion] = useState("");
  const queryClient = useQueryClient();
  const consulta = useQuery({ queryKey: claveAvisos, queryFn: listarAvisosPortal });
  const guardar = useMutation({
    mutationFn: ({ datos, id }: { datos: DatosAvisoPortal; id?: string }) =>
      guardarAvisoPortal(datos, id),
    onSuccess: (aviso) => {
      queryClient.setQueryData<AvisoPortalEditable[]>(claveAvisos, (actuales = []) => [
        aviso,
        ...actuales.filter((actual) => actual.id !== aviso.id),
      ]);
      setSeleccion(aviso.id);
      toast.success("Aviso guardado.");
    },
    onError: (error) => toast.error(error.message || "No se pudo guardar el aviso."),
  });
  const aviso = consulta.data?.find((item) => item.id === seleccion);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Avisos del portal público</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {consulta.isPending ? (
          <p role="status" className="text-sm">
            Cargando avisos…
          </p>
        ) : null}
        {consulta.isError ? (
          <div className="flex items-center gap-3">
            <p role="alert" className="text-sm">
              No se pudieron cargar los avisos.
            </p>
            <Button variant="outline" onClick={() => void consulta.refetch()}>
              Reintentar
            </Button>
          </div>
        ) : null}
        {consulta.data ? (
          <>
            <div className="space-y-1.5">
              <Label htmlFor="aviso-seleccion">Aviso</Label>
              <select
                id="aviso-seleccion"
                className="bg-background flex h-9 w-full rounded-md border px-3 text-sm"
                value={seleccion}
                disabled={guardar.isPending}
                onChange={(evento) => setSeleccion(evento.target.value)}
              >
                <option value="">Crear un aviso</option>
                {consulta.data.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.titulo} · {item.desde}
                    {item.activo ? "" : " · Desactivado"}
                  </option>
                ))}
              </select>
            </div>
            <FormularioAviso
              key={aviso?.id ?? "nuevo"}
              aviso={aviso}
              guardando={guardar.isPending}
              guardar={(datos) => guardar.mutate({ datos, id: aviso?.id })}
            />
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}

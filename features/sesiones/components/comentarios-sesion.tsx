"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/common/spinner";
import { useComentariosSesion, useComentarSesion } from "../hooks";

const hora = (fecha: string) => {
  const d = new Date(fecha.replace(" ", "T"));
  return Number.isNaN(d.getTime())
    ? fecha
    : d.toLocaleString("es-PE", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
};

/** Historial de comentarios de una sesión, con el formulario para el rol con acceso al seguimiento o el docente. */
export function HistorialComentariosSesion({ sesionId }: { sesionId: string }) {
  const consulta = useComentariosSesion(sesionId);
  const comentar = useComentarSesion(sesionId);
  const [texto, setTexto] = React.useState("");
  const datos = consulta.data;

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const limpio = texto.trim();
    if (!limpio) return;
    comentar.mutate(limpio, { onSuccess: () => setTexto("") });
  };

  if (consulta.isLoading) return <p className="text-muted-foreground text-xs">Cargando…</p>;
  return (
    <div className="space-y-3">
      {datos?.comentarios.length ? (
        <ul className="max-h-56 space-y-2 overflow-y-auto pr-1" aria-live="polite">
          {datos.comentarios.map((c) => (
            <li key={c.id} className="bg-muted/50 rounded-xl p-2.5 text-sm">
              <p className="flex flex-wrap items-baseline gap-x-2 text-xs">
                <span className="font-semibold">{c.autor}</span>
                <span className="text-primary font-medium">{c.rol}</span>
                <span className="text-muted-foreground ml-auto">{hora(c.creadoEn)}</span>
              </p>
              <p className="mt-0.5 whitespace-pre-wrap">{c.texto}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground text-xs">Todavía no hay comentarios en esta sesión.</p>
      )}
      {datos?.puedeComentar ? (
        <form onSubmit={enviar} className="flex flex-col gap-2">
          <Textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={2000}
            rows={2}
            placeholder="Escriba un comentario para esta sesión…"
            aria-label="Comentario de la sesión"
          />
          <Button
            type="submit"
            size="sm"
            className="gap-2 self-end"
            disabled={comentar.isPending || !texto.trim()}
          >
            {comentar.isPending && <Spinner className="size-4" />}
            Comentar
          </Button>
        </form>
      ) : (
        <p className="text-muted-foreground text-xs">
          Su perfil solo puede leer estos comentarios.
        </p>
      )}
    </div>
  );
}

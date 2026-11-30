"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ChartColumnIcon,
  CheckmarkCircle02Icon,
  LockIcon,
  SquareUnlock01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/common/status-badge";
import { useCerrarEncuestaMuro, useVotarEncuestaMuro } from "../../../hooks";
import type { EncuestaMuro } from "../../../types";

export function EncuestaMuroCard({
  publicacionId,
  cursoSeccionId,
  encuesta,
  puedeAdministrar,
  anioCerrado,
}: {
  publicacionId: string;
  cursoSeccionId: string;
  encuesta: EncuestaMuro;
  puedeAdministrar: boolean;
  anioCerrado: boolean;
}) {
  const votar = useVotarEncuestaMuro(cursoSeccionId);
  const cerrar = useCerrarEncuestaMuro(cursoSeccionId);

  const deshabilitadoVotar = encuesta.cerrada || anioCerrado || votar.isPending;

  return (
    <div className="bg-muted/25 space-y-2.5 rounded-xl border p-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <HugeiconsIcon
            icon={ChartColumnIcon}
            size={16}
            className="text-primary mt-0.5 shrink-0"
          />
          <p className="text-foreground text-sm font-semibold">{encuesta.pregunta}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {encuesta.cerrada ? (
            <StatusBadge tone="neutral">Votación cerrada</StatusBadge>
          ) : (
            <StatusBadge tone="brand">Encuesta abierta</StatusBadge>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {encuesta.opciones.map((opt) => {
          const porcentaje =
            encuesta.totalVotos > 0 ? Math.round((opt.votos / encuesta.totalVotos) * 100) : 0;
          const esMiVoto = encuesta.miVotoOpcionId === opt.id;

          return (
            <button
              key={opt.id}
              type="button"
              disabled={deshabilitadoVotar}
              onClick={() => votar.mutate({ id: publicacionId, opcionId: opt.id })}
              className={`relative w-full overflow-hidden rounded-lg border px-3 py-2 text-left text-xs transition-all ${
                esMiVoto
                  ? "border-primary bg-primary/5 ring-primary/20 ring-1"
                  : "bg-background hover:border-primary/40 border-border"
              } disabled:cursor-default`}
            >
              {/* Barra de progreso de votos */}
              <div
                className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                  esMiVoto ? "bg-primary/15" : "bg-muted/70"
                }`}
                style={{ width: `${porcentaje}%` }}
              />

              <div className="relative z-10 flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  {esMiVoto && (
                    <HugeiconsIcon
                      icon={CheckmarkCircle02Icon}
                      size={14}
                      className="text-primary shrink-0"
                    />
                  )}
                  <span className={`truncate ${esMiVoto ? "font-semibold" : "font-medium"}`}>
                    {opt.texto}
                  </span>
                </div>

                <div className="text-muted-foreground flex shrink-0 items-center gap-2 text-[11px] font-semibold">
                  <span>
                    {opt.votos} {opt.votos === 1 ? "voto" : "votos"}
                  </span>
                  <span className="text-foreground w-9 text-right">{porcentaje}%</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
        <span>
          Total: {encuesta.totalVotos}{" "}
          {encuesta.totalVotos === 1 ? "participante" : "participantes"}
          {!encuesta.cerrada && !anioCerrado && " · Haz clic en una opción para votar o cambiar"}
        </span>

        {puedeAdministrar && !anioCerrado && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 gap-1 px-2 text-[11px]"
            disabled={cerrar.isPending}
            onClick={() => cerrar.mutate({ id: publicacionId, cerrada: !encuesta.cerrada })}
          >
            <HugeiconsIcon icon={encuesta.cerrada ? SquareUnlock01Icon : LockIcon} size={13} />
            {encuesta.cerrada ? "Reabrir votación" : "Cerrar votación"}
          </Button>
        )}
      </div>
    </div>
  );
}

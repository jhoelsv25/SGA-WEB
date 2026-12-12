"use client";

import * as React from "react";
import { ArrowLeft01Icon, ArrowRight01Icon, Calendar03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import type { DocenteDetalle } from "../../types/docentes.types";

const TAMANO_PAGINA = 10;

export function DocenteObservacionesAulaTab({
  ultimasObservaciones,
}: {
  ultimasObservaciones: DocenteDetalle["ultimasObservaciones"];
}) {
  const [pagina, setPagina] = React.useState(1);
  const totalPaginas = Math.max(1, Math.ceil(ultimasObservaciones.length / TAMANO_PAGINA));
  const paginaSegura = Math.min(pagina, totalPaginas);
  const inicio = (paginaSegura - 1) * TAMANO_PAGINA;
  const visibles = ultimasObservaciones.slice(inicio, inicio + TAMANO_PAGINA);

  return (
    <div className="border-border/70 bg-card overflow-hidden rounded-2xl border shadow-xs">
      {visibles.length === 0 ? (
        <div className="text-muted-foreground flex flex-col items-center justify-center gap-1.5 p-10 text-center text-xs">
          <HugeiconsIcon icon={Calendar03Icon} className="size-5 opacity-40" />
          <p>No hay observaciones de aula registradas para este docente.</p>
        </div>
      ) : (
        <ul className="divide-border/50 divide-y">
          {visibles.map((o) => (
            <li
              key={o.id}
              className="hover:bg-muted/15 flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs transition-colors"
            >
              <div>
                <p className="text-foreground font-semibold">
                  {o.cursoNombre} · {o.seccionNombre}
                </p>
                <p className="text-muted-foreground mt-0.5 inline-flex items-center gap-1 text-[11px]">
                  <HugeiconsIcon icon={Calendar03Icon} className="size-3" />
                  <span>
                    {o.fecha} · {o.horaInicio}–{o.horaFin}
                  </span>
                </p>
              </div>
              <StatusBadge tone="info" size="sm">
                {o.estado}
              </StatusBadge>
            </li>
          ))}
        </ul>
      )}

      {ultimasObservaciones.length > TAMANO_PAGINA ? (
        <div className="border-border/60 bg-muted/15 flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs">
          <span className="text-muted-foreground tabular-nums">
            Mostrando {inicio + 1}–{Math.min(inicio + TAMANO_PAGINA, ultimasObservaciones.length)}{" "}
            de {ultimasObservaciones.length}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={paginaSegura <= 1}
              onClick={() => setPagina((p) => Math.max(1, p - 1))}
              className="h-7 gap-1 rounded-lg px-2.5 text-xs"
            >
              <HugeiconsIcon icon={ArrowLeft01Icon} className="size-3.5" />
              Anterior
            </Button>
            <span className="text-muted-foreground px-2 font-mono text-[11px]">
              {paginaSegura} / {totalPaginas}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={paginaSegura >= totalPaginas}
              onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
              className="h-7 gap-1 rounded-lg px-2.5 text-xs"
            >
              Siguiente
              <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

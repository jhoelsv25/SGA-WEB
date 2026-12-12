"use client";

import * as React from "react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  BookOpen01Icon,
  Clock01Icon,
  EyeIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Modal } from "@/components/common/modal";
import { StatusBadge } from "@/components/common/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, normalizarTexto } from "@/lib/utils";
import type { DocenteDetalle } from "../../types/docentes.types";

type SesionItem = DocenteDetalle["ultimasSesiones"][number];
type FiltroEstado = "todas" | "cumplida" | "parcial" | "no_cumplida" | "justificada" | "pendiente";

const TAMANO_PAGINA = 10;

const ESTADO_SESION_TONE: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  cumplida: "success",
  parcial: "warning",
  no_cumplida: "danger",
  justificada: "info",
  en_curso: "info",
  pendiente: "neutral",
};

const ESTADO_SESION_LABEL: Record<string, string> = {
  cumplida: "Cumplida",
  parcial: "Parcial",
  no_cumplida: "No cumplida",
  justificada: "Justificada",
  en_curso: "En curso",
  pendiente: "Pendiente",
};

const FILTROS: { id: FiltroEstado; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "cumplida", label: "Cumplidas" },
  { id: "parcial", label: "Parciales" },
  { id: "no_cumplida", label: "No cumplidas" },
  { id: "justificada", label: "Justificadas" },
  { id: "pendiente", label: "Pendientes" },
];

export function DocenteSesionesTab({
  ultimasSesiones,
}: {
  ultimasSesiones: DocenteDetalle["ultimasSesiones"];
}) {
  const [busqueda, setBusqueda] = React.useState("");
  const [estadoFiltro, setEstadoFiltro] = React.useState<FiltroEstado>("todas");
  const [pagina, setPagina] = React.useState(1);
  const [sesionDetalle, setSesionDetalle] = React.useState<SesionItem | null>(null);

  const sesionesFiltradas = React.useMemo(() => {
    const q = normalizarTexto(busqueda.trim());
    return ultimasSesiones.filter((s) => {
      if (estadoFiltro !== "todas") {
        if (estadoFiltro === "pendiente") {
          if (s.estado !== "pendiente" && s.estado !== "en_curso") return false;
        } else if (s.estado !== estadoFiltro) {
          return false;
        }
      }
      if (
        q &&
        !normalizarTexto(s.cursoNombre).includes(q) &&
        !normalizarTexto(s.seccionNombre).includes(q) &&
        !normalizarTexto(s.tema).includes(q) &&
        !normalizarTexto(s.fecha).includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [ultimasSesiones, busqueda, estadoFiltro]);

  const totalPaginas = Math.max(1, Math.ceil(sesionesFiltradas.length / TAMANO_PAGINA));
  const paginaSegura = Math.min(pagina, totalPaginas);
  const inicio = (paginaSegura - 1) * TAMANO_PAGINA;
  const visibles = sesionesFiltradas.slice(inicio, inicio + TAMANO_PAGINA);

  return (
    <>
      <div className="border-border/70 bg-card overflow-hidden rounded-2xl border shadow-xs">
        {/* Filtros + buscador */}
        <div className="border-border/60 bg-muted/20 flex flex-wrap items-center justify-between gap-3 border-b p-4">
          <div className="flex flex-wrap items-center gap-1">
            {FILTROS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setEstadoFiltro(f.id);
                  setPagina(1);
                }}
                className={cn(
                  "cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all",
                  estadoFiltro === f.id
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "bg-background/80 text-muted-foreground hover:text-foreground border-border/60 border",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <HugeiconsIcon
              icon={Search01Icon}
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2"
            />
            <Input
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                setPagina(1);
              }}
              placeholder="Buscar fecha, curso o tema..."
              className="bg-background h-8.5 rounded-xl pl-8.5 text-xs"
            />
          </div>
        </div>

        {/* Tabla de sesiones */}
        {visibles.length === 0 ? (
          <div className="text-muted-foreground flex flex-col items-center justify-center gap-1.5 p-10 text-center text-xs">
            <HugeiconsIcon icon={Clock01Icon} className="size-5 opacity-40" />
            <p>No hay sesiones que coincidan con el filtro seleccionado.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/35 text-muted-foreground border-b text-[11px] uppercase">
                <tr>
                  <th className="px-4 py-2.5">Fecha</th>
                  <th className="px-4 py-2.5">Horario</th>
                  <th className="px-4 py-2.5">Curso / Sección</th>
                  <th className="px-4 py-2.5">Tema / Planificación</th>
                  <th className="px-4 py-2.5">Estado</th>
                  <th className="px-4 py-2.5 text-right">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-border/50 divide-y">
                {visibles.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => setSesionDetalle(s)}
                    className="hover:bg-muted/20 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-2.5 font-mono whitespace-nowrap">{s.fecha}</td>
                    <td className="px-4 py-2.5 font-mono whitespace-nowrap">
                      {s.horaInicio}–{s.horaFin}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="text-foreground font-semibold">{s.cursoNombre}</span>
                      <span className="text-muted-foreground block text-[11px]">
                        {s.seccionNombre}
                      </span>
                    </td>
                    <td className="max-w-xs px-4 py-2.5">
                      {s.tema ? (
                        <div className="space-y-0.5">
                          <p className="text-foreground line-clamp-1 font-medium" title={s.tema}>
                            {s.tema}
                          </p>
                          {s.planificada ? (
                            <span className="text-primary text-[10px] font-semibold">
                              Con planificación
                            </span>
                          ) : null}
                        </div>
                      ) : (
                        <span className="text-muted-foreground/70 italic">
                          Sin tema planificado
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <StatusBadge tone={ESTADO_SESION_TONE[s.estado] ?? "neutral"} dot size="sm">
                        {ESTADO_SESION_LABEL[s.estado] ?? s.estado}
                        {s.minutosPerdidos > 0 ? ` · ${s.minutosPerdidos} min` : ""}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSesionDetalle(s);
                        }}
                        className="h-7 gap-1 rounded-lg px-2 text-xs"
                      >
                        <HugeiconsIcon icon={EyeIcon} className="size-3.5" />
                        <span>Ver</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Paginación limpia */}
        {sesionesFiltradas.length > TAMANO_PAGINA ? (
          <div className="border-border/60 bg-muted/15 flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs">
            <span className="text-muted-foreground tabular-nums">
              Mostrando <strong className="text-foreground">{inicio + 1}</strong>–
              <strong className="text-foreground">
                {Math.min(inicio + TAMANO_PAGINA, sesionesFiltradas.length)}
              </strong>{" "}
              de <strong className="text-foreground">{sesionesFiltradas.length}</strong> sesiones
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
              <span className="text-muted-foreground px-2 font-mono text-[11px] tabular-nums">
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

      {/* Modal con el detalle completo de la sesión y qué se iba a hacer */}
      <Modal
        open={Boolean(sesionDetalle)}
        onOpenChange={(open) => {
          if (!open) setSesionDetalle(null);
        }}
        title={
          sesionDetalle
            ? `${sesionDetalle.cursoNombre} · ${sesionDetalle.seccionNombre}`
            : "Detalle de sesión"
        }
        description={
          sesionDetalle
            ? `${sesionDetalle.fecha} · ${sesionDetalle.horaInicio}–${sesionDetalle.horaFin}`
            : undefined
        }
        icon={BookOpen01Icon}
        size="lg"
      >
        {sesionDetalle ? (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                tone={ESTADO_SESION_TONE[sesionDetalle.estado] ?? "neutral"}
                dot
                size="sm"
              >
                {ESTADO_SESION_LABEL[sesionDetalle.estado] ?? sesionDetalle.estado}
              </StatusBadge>
              {sesionDetalle.planificada ? (
                <Badge variant="secondary">Sesión planificada</Badge>
              ) : (
                <Badge variant="outline">Sin planificación registrada</Badge>
              )}
              {sesionDetalle.minutosPerdidos > 0 ? (
                <Badge variant="destructive">{sesionDetalle.minutosPerdidos} min perdidos</Badge>
              ) : null}
            </div>

            <div className="border-border/60 bg-muted/20 space-y-1.5 rounded-xl border p-3.5">
              <p className="text-muted-foreground text-[11px] font-bold uppercase">
                Tema / Qué se iba a desarrollar
              </p>
              <p className="text-foreground text-sm font-semibold">
                {sesionDetalle.tema ||
                  "El docente no registró tema ni planificación para esta sesión."}
              </p>
            </div>

            {sesionDetalle.proposito ? (
              <div className="space-y-1">
                <p className="text-muted-foreground text-[11px] font-bold uppercase">
                  Propósito de aprendizaje
                </p>
                <p className="text-foreground/90 leading-relaxed whitespace-pre-wrap">
                  {sesionDetalle.proposito}
                </p>
              </div>
            ) : null}

            {sesionDetalle.evidencia ? (
              <div className="space-y-1">
                <p className="text-muted-foreground text-[11px] font-bold uppercase">
                  Evidencia esperada
                </p>
                <p className="text-foreground/90 leading-relaxed whitespace-pre-wrap">
                  {sesionDetalle.evidencia}
                </p>
              </div>
            ) : null}

            {sesionDetalle.observaciones ? (
              <div className="space-y-1">
                <p className="text-muted-foreground text-[11px] font-bold uppercase">
                  Observaciones de la sesión
                </p>
                <p className="text-foreground/90 leading-relaxed whitespace-pre-wrap">
                  {sesionDetalle.observaciones}
                </p>
              </div>
            ) : null}

            {sesionDetalle.justificacion ? (
              <div className="border-border/60 bg-muted/20 space-y-1 rounded-xl border p-3">
                <p className="text-muted-foreground text-[11px] font-bold uppercase">
                  Justificación registrada
                </p>
                <p className="text-foreground/90 leading-relaxed whitespace-pre-wrap">
                  {sesionDetalle.justificacion}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </>
  );
}

"use client";

import * as React from "react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Calendar03Icon,
  Clock01Icon,
  FileEditIcon,
  Link01Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DocenteDetalle } from "../../types/docentes.types";

const TAMANO_PAGINA = 8;

const TIPO_NOTA_CONFIG: Record<
  "nota" | "observacion" | "cambio",
  { label: string; tone: "info" | "warning" | "neutral" }
> = {
  observacion: { label: "Observación", tone: "warning" },
  nota: { label: "Nota", tone: "info" },
  cambio: { label: "Registro de cambio", tone: "neutral" },
};

const NOMBRES_DIA: Record<number, string> = {
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
  7: "Domingo",
};

function parsearFechaUtc(valor: string): Date | null {
  const normalizado = valor.includes("T") ? valor : valor.replace(" ", "T");
  const conZona = /[zZ]|[+-]\d{2}:?\d{2}$/.test(normalizado) ? normalizado : `${normalizado}Z`;
  const fecha = new Date(conZona);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

function formatearFechaHoraLima(valor: string): string {
  const fecha = parsearFechaUtc(valor);
  if (!fecha) return valor;
  return fecha.toLocaleString("es-PE", {
    timeZone: "America/Lima",
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function resolverFechaBloqueCorta(
  diaSemana: number | null,
  fechaClase: string | null | undefined,
  creadoEn: string,
): string | null {
  if (fechaClase) {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(fechaClase);
    if (match) return `${match[3]}/${match[2]}/${match[1]}`;
  }
  if (!diaSemana || diaSemana < 1 || diaSemana > 7) return null;
  const ref = parsearFechaUtc(creadoEn);
  if (!ref) return null;
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(ref);
  const y = Number(partes.find((p) => p.type === "year")?.value);
  const m = Number(partes.find((p) => p.type === "month")?.value);
  const d = Number(partes.find((p) => p.type === "day")?.value);
  if (!y || !m || !d) return null;
  const base = new Date(Date.UTC(y, m - 1, d));
  const diaIso = base.getUTCDay() === 0 ? 7 : base.getUTCDay();
  const lunes = new Date(base);
  lunes.setUTCDate(base.getUTCDate() - (diaIso - 1));
  const objetivo = new Date(lunes);
  objetivo.setUTCDate(lunes.getUTCDate() + (diaSemana - 1));
  const dd = String(objetivo.getUTCDate()).padStart(2, "0");
  const mm = String(objetivo.getUTCMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${objetivo.getUTCFullYear()}`;
}

function inicialesDe(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "U";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
}

export function DocenteNotasHorarioTab({
  observacionesHorario = [],
}: {
  observacionesHorario?: NonNullable<DocenteDetalle["observacionesHorario"]>;
}) {
  const [busqueda, setBusqueda] = React.useState("");
  const [pagina, setPagina] = React.useState(1);

  const notasFiltradas = React.useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return observacionesHorario;
    return observacionesHorario.filter((n) => {
      const fechaFmt = resolverFechaBloqueCorta(n.diaSemana, n.fechaClase, n.creadoEn) ?? "";
      return (
        n.contenido.toLowerCase().includes(q) ||
        n.autorNombre.toLowerCase().includes(q) ||
        (n.cursoNombre && n.cursoNombre.toLowerCase().includes(q)) ||
        n.seccionNombre.toLowerCase().includes(q) ||
        fechaFmt.toLowerCase().includes(q) ||
        (n.fechaClase ?? "").toLowerCase().includes(q)
      );
    });
  }, [observacionesHorario, busqueda]);

  const totalPaginas = Math.max(1, Math.ceil(notasFiltradas.length / TAMANO_PAGINA));
  const paginaSegura = Math.min(pagina, totalPaginas);
  const inicio = (paginaSegura - 1) * TAMANO_PAGINA;
  const visibles = notasFiltradas.slice(inicio, inicio + TAMANO_PAGINA);

  return (
    <div className="border-border/70 bg-card overflow-hidden rounded-2xl border shadow-xs">
      <div className="border-border/60 bg-muted/20 flex flex-wrap items-center justify-between gap-2 border-b p-4">
        <p className="text-muted-foreground text-xs">
          Notas, acuerdos y observaciones registradas en los bloques horarios del docente.
        </p>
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
            placeholder="Buscar en notas del horario..."
            className="bg-background h-8.5 rounded-xl pl-8.5 text-xs"
          />
        </div>
      </div>

      {visibles.length === 0 ? (
        <div className="text-muted-foreground flex flex-col items-center justify-center gap-1.5 p-10 text-center text-xs">
          <HugeiconsIcon icon={FileEditIcon} className="size-5 opacity-40" />
          <p>
            {observacionesHorario.length === 0
              ? "Aún no hay notas ni observaciones registradas en los bloques horarios de este docente."
              : "No hay notas que coincidan con la búsqueda."}
          </p>
        </div>
      ) : (
        <ul className="divide-border/50 divide-y">
          {visibles.map((obs) => {
            const metaTipo = TIPO_NOTA_CONFIG[obs.tipo] ?? TIPO_NOTA_CONFIG.observacion;
            const diaTexto = obs.diaSemana ? NOMBRES_DIA[obs.diaSemana] : null;
            const fechaBloque = resolverFechaBloqueCorta(
              obs.diaSemana,
              obs.fechaClase,
              obs.creadoEn,
            );
            const diaConFecha = diaTexto
              ? fechaBloque
                ? `${diaTexto} ${fechaBloque}`
                : diaTexto
              : fechaBloque;
            const bloqueTexto = [
              diaConFecha,
              obs.horaInicio && obs.horaFin ? `${obs.horaInicio}–${obs.horaFin}` : null,
              obs.cursoNombre,
              obs.seccionNombre,
            ]
              .filter(Boolean)
              .join(" · ");

            return (
              <li key={obs.id} className="hover:bg-muted/15 space-y-2 p-4 transition-colors">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold">
                      {inicialesDe(obs.autorNombre)}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-foreground text-xs font-bold">{obs.autorNombre}</span>
                        {obs.autorRol ? (
                          <span className="bg-muted text-muted-foreground rounded-md px-1.5 py-0.5 text-[10px] font-semibold">
                            {obs.autorRol}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-muted-foreground mt-0.5 inline-flex items-center gap-1 text-[11px]">
                        <HugeiconsIcon icon={Clock01Icon} className="size-3" />
                        <span>{formatearFechaHoraLima(obs.creadoEn)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge tone={metaTipo.tone} size="sm">
                      {metaTipo.label}
                    </StatusBadge>
                    {bloqueTexto ? (
                      <span className="border-primary/25 bg-primary/5 text-primary inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold">
                        <HugeiconsIcon icon={Calendar03Icon} className="size-3 shrink-0" />
                        <span>{bloqueTexto}</span>
                      </span>
                    ) : null}
                  </div>
                </div>

                <p className="text-foreground/90 pl-10.5 text-sm leading-relaxed whitespace-pre-wrap">
                  {obs.contenido}
                </p>

                {obs.documentoUrl ? (
                  <div className="pl-10.5">
                    <a
                      href={obs.documentoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="border-primary/25 bg-primary/5 text-primary hover:bg-primary/10 inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors"
                    >
                      <HugeiconsIcon icon={Link01Icon} className="size-3.5 shrink-0" />
                      <span className="truncate">{obs.documentoUrl}</span>
                    </a>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      {notasFiltradas.length > TAMANO_PAGINA ? (
        <div className="border-border/60 bg-muted/15 flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs">
          <span className="text-muted-foreground tabular-nums">
            Mostrando {inicio + 1}–{Math.min(inicio + TAMANO_PAGINA, notasFiltradas.length)} de{" "}
            {notasFiltradas.length}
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

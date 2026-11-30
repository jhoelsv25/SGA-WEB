"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  HelpCircleIcon,
} from "@hugeicons/core-free-icons";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusBadge } from "@/components/common/status-badge";
import type { Entrega, Pregunta } from "../../types";

interface RespuestaGuardada {
  respuesta?: string | string[];
  puntajeObtenido?: number;
  esCorrecta?: boolean;
}

function normalizarSeleccion(valor: string | string[] | undefined): string[] {
  if (Array.isArray(valor)) return valor.map(String);
  if (typeof valor === "string" && valor.trim().length > 0) return [valor];
  return [];
}

function evaluarPregunta(
  preg: Pregunta,
  resp: RespuestaGuardada | undefined,
): {
  estado: "correcta" | "incorrecta" | "pendiente" | "sin_responder";
  puntajeObtenido: number;
  seleccionados: string[];
} {
  if (preg.tipo === "respuesta_corta") {
    const texto = typeof resp?.respuesta === "string" ? resp.respuesta.trim() : "";
    const tienePuntaje = typeof resp?.puntajeObtenido === "number";
    return {
      estado: !texto ? "sin_responder" : tienePuntaje ? "correcta" : "pendiente",
      puntajeObtenido: Number(resp?.puntajeObtenido ?? 0),
      seleccionados: texto ? [texto] : [],
    };
  }

  const seleccionados = normalizarSeleccion(resp?.respuesta);
  if (seleccionados.length === 0) {
    return {
      estado: "sin_responder",
      puntajeObtenido: Number(resp?.puntajeObtenido ?? 0),
      seleccionados: [],
    };
  }

  if (typeof resp?.esCorrecta === "boolean") {
    return {
      estado: resp.esCorrecta ? "correcta" : "incorrecta",
      puntajeObtenido: Number(resp.puntajeObtenido ?? (resp.esCorrecta ? preg.puntaje : 0)),
      seleccionados,
    };
  }

  const opciones = preg.opciones ?? [];
  const idsCorrectas = opciones.filter((o) => o.esCorrecta).map((o) => o.id || o.texto);
  const acierto =
    preg.tipo === "opcion_unica"
      ? seleccionados.length === 1 && idsCorrectas.includes(seleccionados[0])
      : idsCorrectas.length === seleccionados.length &&
        idsCorrectas.every((id) => seleccionados.includes(id));

  return {
    estado: acierto ? "correcta" : "incorrecta",
    puntajeObtenido: Number(resp?.puntajeObtenido ?? (acierto ? preg.puntaje : 0)),
    seleccionados,
  };
}

export function RevisionEvaluacionDocente({
  preguntas,
  entrega,
  calificacionesPreguntas,
  onCambiarPuntajeAbierta,
}: {
  preguntas: Pregunta[];
  entrega: Entrega;
  calificacionesPreguntas: Record<string, { puntajeObtenido: number; comentario?: string }>;
  onCambiarPuntajeAbierta: (pregId: string, puntaje: number) => void;
}) {
  const resumen = React.useMemo(() => {
    let correctas = 0;
    let incorrectas = 0;
    let pendientes = 0;
    let puntajeObtenidoTotal = 0;
    let puntajeMaximoTotal = 0;

    for (const [idx, preg] of preguntas.entries()) {
      const pregId = preg.id || `preg_${idx}`;
      const resp = entrega.respuestas?.[pregId] as RespuestaGuardada | undefined;
      puntajeMaximoTotal += Number(preg.puntaje || 0);

      if (preg.tipo === "respuesta_corta" && preg.id && calificacionesPreguntas[preg.id]) {
        const ptsManual = Number(calificacionesPreguntas[preg.id].puntajeObtenido || 0);
        puntajeObtenidoTotal += ptsManual;
        if (ptsManual > 0) correctas += 1;
        else pendientes += 1;
        continue;
      }

      const evalPreg = evaluarPregunta(preg, resp);
      puntajeObtenidoTotal += evalPreg.puntajeObtenido;
      if (evalPreg.estado === "correcta") correctas += 1;
      else if (evalPreg.estado === "pendiente") pendientes += 1;
      else incorrectas += 1;
    }

    return {
      total: preguntas.length,
      correctas,
      incorrectas,
      pendientes,
      puntajeObtenidoTotal: Number(puntajeObtenidoTotal.toFixed(2)),
      puntajeMaximoTotal: Number(puntajeMaximoTotal.toFixed(2)),
    };
  }, [preguntas, entrega.respuestas, calificacionesPreguntas]);

  return (
    <div className="space-y-3 rounded-xl border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
        <div>
          <h4 className="text-sm font-semibold">
            Revisión de respuestas · Intento #{entrega.intento}
          </h4>
          <p className="text-muted-foreground text-xs">
            Detalle de aciertos, errores y puntaje obtenido por pregunta.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge tone="brand">
            Puntaje: {resumen.puntajeObtenidoTotal} / {resumen.puntajeMaximoTotal} pts
          </StatusBadge>
          <StatusBadge tone="success">{resumen.correctas} correctas</StatusBadge>
          <StatusBadge tone={resumen.incorrectas > 0 ? "danger" : "neutral"}>
            {resumen.incorrectas} falladas
          </StatusBadge>
          {resumen.pendientes > 0 && (
            <StatusBadge tone="warning">{resumen.pendientes} por revisar</StatusBadge>
          )}
        </div>
      </div>

      <div className="space-y-2.5">
        {preguntas.map((preg, idx) => {
          const pregId = preg.id || `preg_${idx}`;
          const resp = entrega.respuestas?.[pregId] as RespuestaGuardada | undefined;
          const evalPreg = evaluarPregunta(preg, resp);

          const esAbierta = preg.tipo === "respuesta_corta";
          const puntajeMostrar =
            esAbierta && preg.id && calificacionesPreguntas[preg.id] !== undefined
              ? calificacionesPreguntas[preg.id].puntajeObtenido
              : evalPreg.puntajeObtenido;

          const bordeClase =
            evalPreg.estado === "correcta"
              ? "border-emerald-200 bg-emerald-50/30 dark:border-emerald-950 dark:bg-emerald-950/15"
              : evalPreg.estado === "incorrecta" || evalPreg.estado === "sin_responder"
                ? "border-rose-200 bg-rose-50/30 dark:border-rose-950 dark:bg-rose-950/15"
                : "border-indigo-200 bg-indigo-50/30 dark:border-indigo-950 dark:bg-indigo-950/15";

          return (
            <div key={pregId} className={`space-y-2 rounded-lg border p-3 ${bordeClase}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <span className="text-muted-foreground mt-0.5 text-xs font-bold">{idx + 1}.</span>
                  <p className="text-xs font-semibold">{preg.enunciado}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {evalPreg.estado === "correcta" && (
                    <StatusBadge tone="success">Correcta</StatusBadge>
                  )}
                  {evalPreg.estado === "incorrecta" && (
                    <StatusBadge tone="danger">Falló</StatusBadge>
                  )}
                  {evalPreg.estado === "sin_responder" && (
                    <StatusBadge tone="warning">Sin responder</StatusBadge>
                  )}
                  {evalPreg.estado === "pendiente" && (
                    <StatusBadge tone="info">Abierta</StatusBadge>
                  )}
                  <span className="text-muted-foreground text-[11px] font-semibold">
                    {puntajeMostrar} / {preg.puntaje} pts
                  </span>
                </div>
              </div>

              {!esAbierta && preg.opciones && preg.opciones.length > 0 && (
                <div className="space-y-1 pl-4">
                  {preg.opciones.map((opt, oIdx) => {
                    const clave = opt.id || opt.texto;
                    const marcada = evalPreg.seleccionados.includes(clave);
                    const correcta = Boolean(opt.esCorrecta);

                    let claseOpt = "bg-background/80 border-border text-muted-foreground";
                    if (correcta && marcada) {
                      claseOpt =
                        "border-emerald-300 bg-emerald-100/70 text-emerald-900 font-medium dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200";
                    } else if (!correcta && marcada) {
                      claseOpt =
                        "border-rose-300 bg-rose-100/70 text-rose-900 font-medium dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200";
                    } else if (correcta && !marcada) {
                      claseOpt =
                        "border-emerald-300/80 bg-emerald-50/70 text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/30 dark:text-emerald-300";
                    }

                    return (
                      <div
                        key={opt.id ?? `${pregId}-${oIdx}`}
                        className={`flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-xs ${claseOpt}`}
                      >
                        <div className="flex items-center gap-2">
                          {correcta ? (
                            <HugeiconsIcon
                              icon={CheckmarkCircle02Icon}
                              size={14}
                              className="shrink-0 text-emerald-600"
                            />
                          ) : marcada ? (
                            <HugeiconsIcon
                              icon={CancelCircleIcon}
                              size={14}
                              className="shrink-0 text-rose-600"
                            />
                          ) : (
                            <HugeiconsIcon
                              icon={HelpCircleIcon}
                              size={14}
                              className="text-muted-foreground/40 shrink-0"
                            />
                          )}
                          <span>{opt.texto}</span>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5 text-[10px] font-semibold">
                          {marcada && <span>Marcó el estudiante</span>}
                          {correcta && !marcada && <span>Respuesta correcta</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {esAbierta && (
                <div className="space-y-2 pl-4">
                  <div className="bg-background rounded-md border p-2 text-xs italic">
                    {typeof resp?.respuesta === "string" && resp.respuesta.trim().length > 0
                      ? `"${resp.respuesta}"`
                      : "(Sin respuesta)"}
                  </div>
                  {preg.id && (
                    <div className="flex items-center gap-3">
                      <Label htmlFor={`input-pts-${preg.id}`} className="text-xs">
                        Puntaje otorgado:
                      </Label>
                      <Input
                        id={`input-pts-${preg.id}`}
                        type="number"
                        min={0}
                        max={preg.puntaje}
                        step={0.5}
                        value={calificacionesPreguntas[preg.id]?.puntajeObtenido ?? 0}
                        onChange={(e) => {
                          const val = Math.min(
                            preg.puntaje,
                            Math.max(0, Number(e.target.value) || 0),
                          );
                          onCambiarPuntajeAbierta(preg.id!, val);
                        }}
                        className="h-7 w-20 text-center text-xs"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

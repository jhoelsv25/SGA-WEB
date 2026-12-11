"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  Attachment01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Delete02Icon,
  FloppyDiskIcon,
  InformationCircleIcon,
  SparklesIcon,
  Upload01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { SelectOption, type SelectOptionItem } from "@/components/common/select";
import { toast } from "@/lib/toast";
import { aValorDateTimeLocal } from "@/lib/formatters/date";
import { subirAdjuntoTarea, urlDeArchivo } from "../../api";
import { useActualizarTarea, useCrearTarea, useEstadoIaTareas } from "../../hooks";
import {
  ModalAsistenteIaTarea,
  type ModoAplicacionTareaIa,
} from "../modals/modal-asistente-ia-tarea";
import { SelectorFormatosArchivo } from "./selector-formatos-archivo";
import type {
  AdjuntoMaterial,
  CalculoNotaIntentos,
  Pregunta,
  RevelarRespuestas,
  SugerenciaTareaIa,
  Tarea,
  TipoPregunta,
  TipoTarea,
} from "../../types";

const TIPOS_TAREA_OPCIONES: Array<{ value: TipoTarea; label: string; desc: string }> = [
  {
    value: "trabajo",
    label: "Trabajo",
    desc: "Entrega de archivos, enlaces o texto (1 intento editable)",
  },
  {
    value: "proyecto",
    label: "Proyecto",
    desc: "Entrega integral a largo plazo (1 intento editable)",
  },
  {
    value: "cuestionario",
    label: "Cuestionario",
    desc: "Preguntas interactivas con autocalificación e intentos",
  },
  {
    value: "examen",
    label: "Examen",
    desc: "Evaluación formal con tiempo límite y control estricto",
  },
];

const TIEMPOS_PRESET = [15, 20, 30, 45, 60, 90, 120] as const;

const OPCIONES_TIEMPO_LIMITE: SelectOptionItem<string>[] = [
  { value: "sin_limite", label: "Sin límite de tiempo" },
  { value: "15", label: "15 minutos" },
  { value: "20", label: "20 minutos" },
  { value: "30", label: "30 minutos" },
  { value: "45", label: "45 minutos (1 hora pedagógica)" },
  { value: "60", label: "60 minutos" },
  { value: "90", label: "90 minutos (2 horas pedagógicas)" },
  { value: "120", label: "120 minutos" },
  { value: "personalizado", label: "Otro tiempo..." },
];

const OPCIONES_INTENTOS_MAXIMOS: SelectOptionItem<string>[] = Array.from(
  { length: 10 },
  (_, idx) => {
    const n = idx + 1;
    return {
      value: String(n),
      label: n === 1 ? "1 intento" : `${n} intentos`,
    };
  },
);

const OPCIONES_CALCULO_NOTA: SelectOptionItem<CalculoNotaIntentos>[] = [
  { value: "mas_alta", label: "La más alta" },
  { value: "ultima", label: "La última" },
  { value: "promedio", label: "Promedio" },
];

const OPCIONES_REVELAR_RESPUESTAS: SelectOptionItem<RevelarRespuestas>[] = [
  { value: "al_terminar_intentos", label: "Al agotar los intentos" },
  { value: "despues_fecha_limite", label: "Tras la fecha límite" },
  { value: "inmediato", label: "Inmediatamente" },
  { value: "nunca", label: "Nunca" },
];

export interface TareaFormProps {
  cursoSeccionId: string;
  tarea?: Tarea | null;
  unidades?: Array<{ id: string; titulo: string }>;
  unidadIdDefecto?: string;
  periodoIdDefecto?: string;
  onCancel: () => void;
  onSuccess?: () => void;
}

export function TareaForm({
  cursoSeccionId,
  tarea,
  unidades = [],
  unidadIdDefecto,
  periodoIdDefecto,
  onCancel,
  onSuccess,
}: TareaFormProps) {
  const esEdicion = Boolean(tarea);
  const crear = useCrearTarea(cursoSeccionId);
  const actualizar = useActualizarTarea();
  const { data: estadoIa } = useEstadoIaTareas();
  const [modalIaAbierto, setModalIaAbierto] = React.useState(false);

  const [titulo, setTitulo] = React.useState(tarea?.titulo ?? "");
  const [instrucciones, setInstrucciones] = React.useState(tarea?.instrucciones ?? "");
  const [adjuntos, setAdjuntos] = React.useState<AdjuntoMaterial[]>(tarea?.adjuntos ?? []);
  const [subiendoAdjunto, setSubiendoAdjunto] = React.useState(false);
  const inputAdjuntoRef = React.useRef<HTMLInputElement | null>(null);
  const [tipo, setTipo] = React.useState<TipoTarea>(tarea?.tipo ?? "trabajo");
  const [unidadId, setUnidadId] = React.useState<string>(tarea?.unidadId ?? unidadIdDefecto ?? "");
  const [fechaLimite, setFechaLimite] = React.useState(() => {
    if (tarea?.fechaLimite) return aValorDateTimeLocal(tarea.fechaLimite);
    const enUnaSemana = new Date();
    enUnaSemana.setDate(enUnaSemana.getDate() + 7);
    enUnaSemana.setHours(23, 59, 0, 0);
    return aValorDateTimeLocal(enUnaSemana);
  });
  const [permiteEntregaTardia, setPermiteEntregaTardia] = React.useState(
    tarea?.permiteEntregaTardia ?? false,
  );
  const [intentosMaximos, setIntentosMaximos] = React.useState(tarea?.intentosMaximos || 1);
  const [limiteTiempoMinutos, setLimiteTiempoMinutos] = React.useState<number | "">(
    tarea?.limiteTiempoMinutos ?? "",
  );
  const [tiempoPersonalizado, setTiempoPersonalizado] = React.useState<boolean>(() => {
    const val = tarea?.limiteTiempoMinutos;
    return (
      typeof val === "number" && !TIEMPOS_PRESET.includes(val as (typeof TIEMPOS_PRESET)[number])
    );
  });
  const [calculoNotaIntentos, setCalculoNotaIntentos] = React.useState<CalculoNotaIntentos>(
    tarea?.calculoNotaIntentos || "mas_alta",
  );
  const [revelarRespuestas, setRevelarRespuestas] = React.useState<RevelarRespuestas>(
    tarea?.revelarRespuestas || "al_terminar_intentos",
  );
  const [tiposArchivo, setTiposArchivo] = React.useState(
    tarea?.tiposArchivo ?? "pdf, docx, imagen",
  );
  const [preguntas, setPreguntas] = React.useState<Pregunta[]>(tarea?.preguntas || []);
  const [errorGuardar, setErrorGuardar] = React.useState<string | null>(null);

  const esEvaluacionConPreguntas = tipo === "cuestionario" || tipo === "examen";

  // Puntaje total acumulado de las preguntas
  const puntajeTotal = React.useMemo(() => {
    return preguntas.reduce((sum, p) => sum + (Number(p.puntaje) || 0), 0);
  }, [preguntas]);

  const opcionesUnidades = React.useMemo<SelectOptionItem<string>[]>(() => {
    return [
      { value: "sin_asignar", label: "Sin unidad asignada" },
      ...unidades.map((u) => ({
        value: u.id,
        label: u.titulo,
      })),
    ];
  }, [unidades]);

  const agregarPregunta = (tipoPreg: TipoPregunta) => {
    const orden = preguntas.length + 1;
    let opcionesIniciales = undefined;
    if (tipoPreg === "opcion_unica" || tipoPreg === "opcion_multiple") {
      opcionesIniciales = [
        { id: `opt-${Date.now()}-1`, texto: "Opción A", esCorrecta: true, orden: 1 },
        { id: `opt-${Date.now()}-2`, texto: "Opción B", esCorrecta: false, orden: 2 },
      ];
    }

    setPreguntas((prev) => [
      ...prev,
      {
        id: `preg-${Date.now()}`,
        enunciado: `Pregunta ${orden}`,
        tipo: tipoPreg,
        puntaje: 2,
        orden,
        opciones: opcionesIniciales,
      },
    ]);
  };

  const eliminarPregunta = (idx: number) => {
    setPreguntas((prev) => prev.filter((_, i) => i !== idx));
  };

  const actualizarPregunta = (idx: number, patch: Partial<Pregunta>) => {
    setPreguntas((prev) => prev.map((p, i) => (i === idx ? { ...p, ...patch } : p)));
  };

  const agregarOpcion = (pregIdx: number) => {
    const p = preguntas[pregIdx];
    const nuevaOpcion = {
      id: `opt-${Date.now()}`,
      texto: `Opción ${String.fromCharCode(65 + (p.opciones?.length || 0))}`,
      esCorrecta: false,
      orden: (p.opciones?.length || 0) + 1,
    };
    actualizarPregunta(pregIdx, {
      opciones: [...(p.opciones || []), nuevaOpcion],
    });
  };

  const toggleOpcionCorrecta = (pregIdx: number, optIdx: number) => {
    const p = preguntas[pregIdx];
    if (!p.opciones) return;
    if (p.tipo === "opcion_unica") {
      const nuevasOpciones = p.opciones.map((o, i) => ({
        ...o,
        esCorrecta: i === optIdx,
      }));
      actualizarPregunta(pregIdx, { opciones: nuevasOpciones });
    } else {
      const nuevasOpciones = p.opciones.map((o, i) =>
        i === optIdx ? { ...o, esCorrecta: !o.esCorrecta } : o,
      );
      actualizarPregunta(pregIdx, { opciones: nuevasOpciones });
    }
  };

  const guardar = async (publicar: boolean) => {
    setErrorGuardar(null);
    if (!titulo.trim()) {
      const msg = "El título de la tarea es obligatorio.";
      setErrorGuardar(msg);
      toast.error(msg);
      return;
    }
    if (!fechaLimite) {
      const msg = "Indique la fecha y hora límite.";
      setErrorGuardar(msg);
      toast.error(msg);
      return;
    }

    const preguntasLimpias: Pregunta[] | undefined = esEvaluacionConPreguntas
      ? preguntas.map((p, idx) => ({
          ...(p.id ? { id: p.id } : {}),
          enunciado: p.enunciado.trim(),
          tipo: p.tipo,
          puntaje: Number(p.puntaje),
          orden: idx + 1,
          ...(p.tipo !== "respuesta_corta" && p.opciones
            ? {
                opciones: p.opciones.map((o, oIdx) => ({
                  ...(o.id ? { id: o.id } : {}),
                  texto: o.texto.trim(),
                  esCorrecta: Boolean(o.esCorrecta),
                  orden: oIdx + 1,
                })),
              }
            : {}),
        }))
      : undefined;

    const payload = {
      titulo: titulo.trim(),
      instrucciones: instrucciones.trim() || undefined,
      adjuntos,
      tipo,
      fechaLimite: new Date(fechaLimite).toISOString(),
      permiteEntregaTardia,
      intentosMaximos: esEvaluacionConPreguntas ? Number(intentosMaximos) || 1 : 1,
      limiteTiempoMinutos:
        tipo === "examen" && limiteTiempoMinutos ? Number(limiteTiempoMinutos) : undefined,
      calculoNotaIntentos,
      revelarRespuestas,
      tiposArchivo: !esEvaluacionConPreguntas ? tiposArchivo : undefined,
      publicar,
      unidadId: unidadId || undefined,
      periodoId: periodoIdDefecto,
      preguntas: preguntasLimpias,
    };

    try {
      if (esEdicion && tarea) {
        const { periodoId: _periodoId, ...payloadActualizacion } = payload;
        void _periodoId;
        await actualizar.mutateAsync({ id: tarea.id, ...payloadActualizacion });
      } else {
        await crear.mutateAsync(payload);
      }
      onSuccess?.();
    } catch (err) {
      setErrorGuardar(err instanceof Error ? err.message : "No se pudo guardar la tarea.");
    }
  };

  const handleSubirAdjuntos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivos = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (archivos.length === 0) return;
    setSubiendoAdjunto(true);
    try {
      const subidos: AdjuntoMaterial[] = [];
      for (const archivo of archivos) {
        const res = await subirAdjuntoTarea(cursoSeccionId, archivo);
        subidos.push(res);
      }
      setAdjuntos((prev) => [...prev, ...subidos]);
      toast.success(
        subidos.length === 1
          ? "Archivo adjuntado a la actividad."
          : `${subidos.length} archivos adjuntados a la actividad.`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo subir el archivo.");
    } finally {
      setSubiendoAdjunto(false);
    }
  };

  const quitarAdjunto = (idx: number) => {
    setAdjuntos((prev) => prev.filter((_, i) => i !== idx));
  };

  const isPending = crear.isPending || actualizar.isPending || subiendoAdjunto;

  const unidadSeleccionadaTitulo = React.useMemo(
    () => unidades.find((u) => u.id === unidadId)?.titulo,
    [unidades, unidadId],
  );

  const tieneContenidoPrevio =
    Boolean(titulo.trim() || instrucciones.trim()) ||
    (esEvaluacionConPreguntas && preguntas.length > 0);

  const handleAplicarSugerenciaIa = (
    sugerencia: SugerenciaTareaIa,
    modo: ModoAplicacionTareaIa,
  ) => {
    if (modo === "reemplazar" || !titulo.trim()) {
      setTitulo(sugerencia.titulo);
    }
    if (modo === "reemplazar" || !instrucciones.trim()) {
      setInstrucciones(sugerencia.instrucciones);
    }
    if (esEvaluacionConPreguntas && sugerencia.preguntas && sugerencia.preguntas.length > 0) {
      const marca = Date.now();
      const nuevas: Pregunta[] = sugerencia.preguntas.map((p, pIdx) => ({
        id: `preg-ia-${marca}-${pIdx}`,
        enunciado: p.enunciado,
        tipo: p.tipo,
        puntaje: p.puntaje,
        orden: pIdx + 1,
        opciones: p.opciones?.map((o, oIdx) => ({
          id: `opt-ia-${marca}-${pIdx}-${oIdx}`,
          texto: o.texto,
          esCorrecta: o.esCorrecta,
          orden: oIdx + 1,
        })),
      }));

      setPreguntas((prev) =>
        modo === "complementar" && prev.length > 0
          ? [...prev, ...nuevas].map((item, idx) => ({ ...item, orden: idx + 1 }))
          : nuevas,
      );
    }
  };

  return (
    <form onSubmit={(e) => e.preventDefault()} className="space-y-5 py-2">
      {/* Selector de Tipo + Asistente IA */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label className="text-sm font-medium">Tipo de actividad</Label>
          {estadoIa?.disponible && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 h-8 gap-1.5 rounded-full px-3 text-xs font-semibold"
              onClick={() => setModalIaAbierto(true)}
              disabled={isPending}
            >
              <HugeiconsIcon icon={SparklesIcon} size={14} />
              <span>
                {esEvaluacionConPreguntas ? "Generar preguntas con IA" : "Redactar con IA"}
              </span>
            </Button>
          )}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TIPOS_TAREA_OPCIONES.map((opt) => (
            <button
              key={opt.value}
              type="button"
              id={`btn-tipo-${opt.value}`}
              onClick={() => {
                setTipo(opt.value);
                if (opt.value === "trabajo" || opt.value === "proyecto") {
                  setIntentosMaximos(1);
                }
              }}
              className={`flex flex-col items-start rounded-lg border p-3 text-left transition-all ${
                tipo === opt.value
                  ? "border-primary bg-primary/5 ring-primary/20 ring-2"
                  : "hover:bg-muted/50 border-border"
              }`}
            >
              <span className="text-sm font-semibold">{opt.label}</span>
              <span className="text-muted-foreground mt-1 line-clamp-2 text-xs">{opt.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Título e Instrucciones */}
      <div className="space-y-4">
        <div>
          <Label htmlFor="input-titulo-tarea">Título de la actividad *</Label>
          <Input
            id="input-titulo-tarea"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ej. Resolver 10 ecuaciones cuadráticas"
            maxLength={150}
            className="mt-1"
          />
        </div>

        <div>
          <Label htmlFor="input-instrucciones-tarea">Instrucciones o consigna</Label>
          <Textarea
            id="input-instrucciones-tarea"
            value={instrucciones}
            onChange={(e) => setInstrucciones(e.target.value)}
            placeholder="Indique los criterios, pasos o recomendaciones para resolver la actividad..."
            rows={3}
            className="mt-1 resize-y"
          />
        </div>

        {/* Archivos adjuntos de la consigna (ficha, PDF, Word, imagen, etc.) */}
        <div className="space-y-2 rounded-xl border border-dashed p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-foreground text-xs font-semibold">
                Archivos adjuntos de la consigna (opcional)
              </p>
              <p className="text-muted-foreground text-[11px]">
                Puede subir una ficha, guía, PDF, Word o imagen en lugar de escribir toda la
                consigna.
              </p>
            </div>
            <input
              ref={inputAdjuntoRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => void handleSubirAdjuntos(e)}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={subiendoAdjunto}
              onClick={() => inputAdjuntoRef.current?.click()}
              className="h-8 gap-1.5 rounded-lg text-xs font-semibold"
            >
              <HugeiconsIcon icon={Upload01Icon} size={14} />
              <span>{subiendoAdjunto ? "Subiendo..." : "Subir archivo"}</span>
            </Button>
          </div>

          {adjuntos.length > 0 && (
            <ul className="space-y-1.5 pt-1">
              {adjuntos.map((adj, idx) => (
                <li
                  key={`${adj.url}-${idx}`}
                  className="bg-muted/50 flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs"
                >
                  <a
                    href={urlDeArchivo(adj.url)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary flex min-w-0 items-center gap-1.5 font-medium hover:underline"
                  >
                    <HugeiconsIcon icon={Attachment01Icon} size={14} className="shrink-0" />
                    <span className="truncate">{adj.nombre || "Archivo adjunto"}</span>
                    {adj.tamanoBytes ? (
                      <span className="text-muted-foreground shrink-0 text-[11px] font-normal">
                        ({Math.max(1, Math.round(adj.tamanoBytes / 1024))} KB)
                      </span>
                    ) : null}
                  </a>
                  <button
                    type="button"
                    onClick={() => quitarAdjunto(idx)}
                    className="text-muted-foreground hover:text-destructive shrink-0 rounded p-0.5 transition-colors"
                    aria-label="Quitar archivo adjunto"
                  >
                    <HugeiconsIcon icon={Cancel01Icon} size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {unidades.length > 0 && (
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Unidad de aprendizaje (opcional)</Label>
            <SelectOption
              value={unidadId || "sin_asignar"}
              onSelect={(val) => setUnidadId(val === "sin_asignar" ? "" : val)}
              options={opcionesUnidades}
              placeholder="Seleccionar unidad..."
              searchPlaceholder="Buscar unidad..."
              emptyMessage="No se encontraron unidades."
            />
          </div>
        )}
      </div>

      {/* Parámetros de Entrega y Plazo */}
      <div className="bg-muted/40 grid grid-cols-1 gap-4 rounded-xl border p-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="input-fecha-limite">Fecha y hora límite *</Label>
          <Input
            id="input-fecha-limite"
            type="datetime-local"
            value={fechaLimite}
            onChange={(e) => setFechaLimite(e.target.value)}
            className="mt-1"
          />
        </div>

        <div className="flex flex-col justify-end">
          <div className="bg-background flex items-center justify-between rounded-lg border p-2.5">
            <div className="space-y-0.5">
              <Label htmlFor="switch-entrega-tardia" className="cursor-pointer text-xs font-medium">
                Permitir entregas tardías
              </Label>
              <p className="text-muted-foreground text-[11px]">
                Se aceptarán entregas marcadas como fuera de plazo.
              </p>
            </div>
            <Switch
              id="switch-entrega-tardia"
              checked={permiteEntregaTardia}
              onCheckedChange={setPermiteEntregaTardia}
            />
          </div>
        </div>

        {!esEvaluacionConPreguntas && (
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Formatos de archivo permitidos</Label>
            <SelectorFormatosArchivo
              value={tiposArchivo}
              onChange={setTiposArchivo}
              disabled={isPending}
            />
          </div>
        )}
      </div>

      {/* Configuración especial de Cuestionario / Examen */}
      {esEvaluacionConPreguntas ? (
        <div className="space-y-4 rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 dark:border-indigo-950 dark:bg-indigo-950/20">
          <div className="flex items-center justify-between border-b pb-2">
            <div>
              <h4 className="text-sm font-semibold text-indigo-950 dark:text-indigo-200">
                Configuración de Evaluación e Intentos
              </h4>
              <p className="text-muted-foreground text-xs">
                Reglas de resolución, tiempo límite y cálculo de nota.
              </p>
            </div>
          </div>

          <div
            className={`grid grid-cols-1 gap-4 ${
              tipo === "examen" ? "sm:grid-cols-2" : "sm:grid-cols-3"
            }`}
          >
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Intentos máximos</Label>
              <SelectOption
                value={String(Math.min(10, Math.max(1, Math.round(intentosMaximos || 1))))}
                onSelect={(val) => setIntentosMaximos(Number(val) || 1)}
                options={OPCIONES_INTENTOS_MAXIMOS}
                placeholder="Seleccione intentos"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Cálculo de nota</Label>
              <SelectOption
                value={calculoNotaIntentos}
                onSelect={(val) => setCalculoNotaIntentos(val as CalculoNotaIntentos)}
                options={OPCIONES_CALCULO_NOTA}
                placeholder="Seleccione método"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Mostrar respuestas correctas</Label>
              <SelectOption
                value={revelarRespuestas}
                onSelect={(val) => setRevelarRespuestas(val as RevelarRespuestas)}
                options={OPCIONES_REVELAR_RESPUESTAS}
                placeholder="Seleccione visibilidad"
              />
            </div>

            {tipo === "examen" && (
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Tiempo límite</Label>
                <div className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <SelectOption
                      value={
                        tiempoPersonalizado
                          ? "personalizado"
                          : limiteTiempoMinutos
                            ? String(limiteTiempoMinutos)
                            : "sin_limite"
                      }
                      onSelect={(val) => {
                        if (val === "sin_limite") {
                          setTiempoPersonalizado(false);
                          setLimiteTiempoMinutos("");
                        } else if (val === "personalizado") {
                          setTiempoPersonalizado(true);
                          if (!limiteTiempoMinutos) setLimiteTiempoMinutos(40);
                        } else {
                          setTiempoPersonalizado(false);
                          setLimiteTiempoMinutos(Number(val));
                        }
                      }}
                      options={OPCIONES_TIEMPO_LIMITE}
                      placeholder="Sin límite de tiempo"
                    />
                  </div>
                  {tiempoPersonalizado && (
                    <div className="flex w-28 shrink-0 items-center gap-1.5">
                      <Input
                        id="input-limite-tiempo"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={300}
                        step={1}
                        value={limiteTiempoMinutos}
                        onKeyDown={(e) => {
                          if ([".", ",", "e", "E", "+", "-"].includes(e.key)) {
                            e.preventDefault();
                          }
                        }}
                        onChange={(e) => {
                          const raw = e.target.value;
                          if (raw === "") {
                            setLimiteTiempoMinutos("");
                            return;
                          }
                          const parsed = Number.parseInt(raw, 10);
                          if (!Number.isNaN(parsed)) {
                            setLimiteTiempoMinutos(Math.min(300, Math.max(1, parsed)));
                          }
                        }}
                        placeholder="40"
                        className="h-9 text-center font-mono text-sm"
                      />
                      <span className="text-muted-foreground text-xs">min</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Editor de Preguntas */}
          <div className="space-y-3 pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">Preguntas ({preguntas.length})</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                    Math.abs(puntajeTotal - 20) < 0.01
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                      : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                  }`}
                >
                  Total: {puntajeTotal.toFixed(1)} / 20 pts
                </span>
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 gap-1 text-xs"
                  onClick={() => agregarPregunta("opcion_unica")}
                >
                  <HugeiconsIcon icon={Add01Icon} size={14} /> Opción Única
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 gap-1 text-xs"
                  onClick={() => agregarPregunta("opcion_multiple")}
                >
                  <HugeiconsIcon icon={Add01Icon} size={14} /> Opción Múltiple
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 gap-1 text-xs"
                  onClick={() => agregarPregunta("respuesta_corta")}
                >
                  <HugeiconsIcon icon={Add01Icon} size={14} /> Pregunta Abierta
                </Button>
              </div>
            </div>

            {preguntas.length === 0 ? (
              <div className="text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
                No ha agregado preguntas aún. Agregue preguntas de opción única, múltiple o
                abiertas. Para publicar, la suma debe ser exactamente 20 puntos.
              </div>
            ) : (
              <div className="space-y-3">
                {preguntas.map((preg, pIdx) => (
                  <div
                    key={preg.id || pIdx}
                    className="bg-background space-y-2 rounded-lg border p-3 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground text-xs font-bold">
                        #{pIdx + 1} · {preg.tipo.replace("_", " ").toUpperCase()}
                      </span>
                      <div className="flex items-center gap-2">
                        <Label className="text-xs">Puntos:</Label>
                        <Input
                          type="number"
                          min={0.1}
                          max={20}
                          step={0.5}
                          value={preg.puntaje}
                          onChange={(e) =>
                            actualizarPregunta(pIdx, { puntaje: Number(e.target.value) || 0 })
                          }
                          className="h-7 w-16 text-center text-xs"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-destructive h-7 w-7"
                          onClick={() => eliminarPregunta(pIdx)}
                        >
                          <HugeiconsIcon icon={Delete02Icon} size={14} />
                        </Button>
                      </div>
                    </div>

                    <Input
                      value={preg.enunciado}
                      onChange={(e) => actualizarPregunta(pIdx, { enunciado: e.target.value })}
                      placeholder="Enunciado de la pregunta..."
                      className="h-8 text-sm"
                    />

                    {/* Opciones si es cerrada */}
                    {preg.tipo !== "respuesta_corta" && (
                      <div className="space-y-1.5 border-l-2 border-indigo-200 pt-1 pl-3">
                        {preg.opciones?.map((opt, oIdx) => (
                          <div key={opt.id || oIdx} className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleOpcionCorrecta(pIdx, oIdx)}
                              className={`flex h-6 w-6 items-center justify-center rounded-full border transition-all ${
                                opt.esCorrecta
                                  ? "border-emerald-600 bg-emerald-600 text-white"
                                  : "border-muted-foreground/30 text-transparent hover:border-emerald-600"
                              }`}
                              title="Marcar como correcta"
                            >
                              <HugeiconsIcon icon={CheckmarkCircle02Icon} size={14} />
                            </button>
                            <Input
                              value={opt.texto}
                              onChange={(e) => {
                                const nuevas = [...(preg.opciones || [])];
                                nuevas[oIdx] = { ...opt, texto: e.target.value };
                                actualizarPregunta(pIdx, { opciones: nuevas });
                              }}
                              className="h-7 flex-1 text-xs"
                            />
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-6 p-0 text-[11px] text-indigo-600 hover:bg-transparent dark:text-indigo-400"
                          onClick={() => agregarOpcion(pIdx)}
                        >
                          + Agregar otra opción
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/50 p-3 text-xs text-amber-800 dark:border-amber-950 dark:bg-amber-950/30 dark:text-amber-200">
          <HugeiconsIcon icon={InformationCircleIcon} size={16} className="shrink-0" />
          <span>
            Los trabajos y proyectos permiten una única entrega que el estudiante puede editar o
            reemplazar libremente hasta la fecha límite o hasta que sea calificada por el docente.
          </span>
        </div>
      )}

      {errorGuardar && (
        <div
          role="alert"
          className="border-destructive/40 bg-destructive/10 text-destructive rounded-md border px-3 py-2 text-xs font-medium"
        >
          {errorGuardar}
        </div>
      )}

      {/* Acciones */}
      <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          className="gap-2"
          onClick={onCancel}
          disabled={isPending}
        >
          <HugeiconsIcon icon={Cancel01Icon} size={16} />
          <span>Cancelar</span>
        </Button>
        <Button
          type="button"
          variant="secondary"
          id="btn-guardar-borrador-tarea"
          className="gap-2"
          onClick={() => void guardar(false)}
          disabled={isPending}
        >
          <HugeiconsIcon icon={FloppyDiskIcon} size={16} />
          <span>Guardar borrador</span>
        </Button>
        <Button
          type="button"
          id="btn-publicar-tarea"
          className="gap-2"
          onClick={() => void guardar(true)}
          disabled={isPending}
        >
          <HugeiconsIcon icon={Upload01Icon} size={16} />
          <span>{isPending ? "Guardando..." : "Publicar ahora"}</span>
        </Button>
      </div>

      <ModalAsistenteIaTarea
        open={modalIaAbierto}
        onOpenChange={setModalIaAbierto}
        cursoSeccionId={cursoSeccionId}
        tipo={tipo}
        temaInicial={titulo.trim() || unidadSeleccionadaTitulo || ""}
        unidadTitulo={unidadSeleccionadaTitulo}
        tieneContenidoPrevio={tieneContenidoPrevio}
        onAplicar={handleAplicarSugerenciaIa}
      />
    </form>
  );
}

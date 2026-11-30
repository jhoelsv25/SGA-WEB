"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { SparklesIcon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/modal";
import { SelectOption, type SelectOptionItem } from "@/components/common/select";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/lib/toast";
import { useAsistirTareaIa } from "../../hooks";
import type { DificultadTareaIa, SugerenciaTareaIa, TipoPregunta, TipoTarea } from "../../types";

export type ModoAplicacionTareaIa = "reemplazar" | "complementar";

const OPCIONES_CANTIDAD: SelectOptionItem<string>[] = [
  { value: "4", label: "4 preguntas (5 pts c/u)" },
  { value: "5", label: "5 preguntas (4 pts c/u)" },
  { value: "6", label: "6 preguntas" },
  { value: "8", label: "8 preguntas (2.5 pts c/u)" },
  { value: "10", label: "10 preguntas (2 pts c/u)" },
  { value: "12", label: "12 preguntas" },
];

const OPCIONES_DIFICULTAD: SelectOptionItem<DificultadTareaIa>[] = [
  { value: "basico", label: "Básico (comprensión inicial)" },
  { value: "intermedio", label: "Intermedio (aplicación y análisis)" },
  { value: "avanzado", label: "Avanzado (resolución compleja)" },
];

const TIPOS_PREGUNTA_CHIPS: Array<{ value: TipoPregunta; label: string }> = [
  { value: "opcion_unica", label: "Opción única" },
  { value: "opcion_multiple", label: "Opción múltiple" },
  { value: "respuesta_corta", label: "Pregunta abierta" },
];

const ETIQUETA_TIPO_ACTIVIDAD: Record<TipoTarea, string> = {
  trabajo: "trabajo",
  proyecto: "proyecto",
  cuestionario: "cuestionario",
  examen: "examen",
};

interface FormularioIaProps {
  cursoSeccionId: string;
  tipo: TipoTarea;
  temaInicial: string;
  unidadTitulo?: string;
  tieneContenidoPrevio: boolean;
  onAplicar: (sugerencia: SugerenciaTareaIa, modo: ModoAplicacionTareaIa) => void;
  onCerrar: () => void;
}

function FormularioAsistenteIaTarea({
  cursoSeccionId,
  tipo,
  temaInicial,
  unidadTitulo,
  tieneContenidoPrevio,
  onAplicar,
  onCerrar,
}: FormularioIaProps) {
  const esEvaluacion = tipo === "cuestionario" || tipo === "examen";
  const asistir = useAsistirTareaIa(cursoSeccionId);

  const [tema, setTema] = React.useState(temaInicial);
  const [cantidadPreguntas, setCantidadPreguntas] = React.useState("5");
  const [dificultad, setDificultad] = React.useState<DificultadTareaIa>("intermedio");
  const [tiposPregunta, setTiposPregunta] = React.useState<TipoPregunta[]>([
    "opcion_unica",
    "opcion_multiple",
    "respuesta_corta",
  ]);
  const [indicaciones, setIndicaciones] = React.useState("");
  const [modo, setModo] = React.useState<ModoAplicacionTareaIa>(
    tieneContenidoPrevio ? "complementar" : "reemplazar",
  );
  const [error, setError] = React.useState<string | null>(null);

  const toggleTipoPregunta = (valor: TipoPregunta) => {
    setTiposPregunta((prev) => {
      if (prev.includes(valor)) {
        if (prev.length === 1) return prev;
        return prev.filter((t) => t !== valor);
      }
      return [...prev, valor];
    });
  };

  const handleGenerar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const temaLimpio = tema.trim();
    if (temaLimpio.length < 3) {
      setError("Indica el tema principal (al menos 3 caracteres).");
      return;
    }

    try {
      const res = await asistir.mutateAsync({
        tipo,
        tema: temaLimpio,
        unidadTitulo: unidadTitulo?.trim() || undefined,
        ...(esEvaluacion
          ? {
              cantidadPreguntas: Number(cantidadPreguntas) || 5,
              tiposPregunta,
            }
          : {}),
        dificultad,
        indicaciones: indicaciones.trim() || undefined,
      });

      onAplicar(res.sugerencia, modo);
      toast.success(
        esEvaluacion
          ? `Se generaron ${res.sugerencia.preguntas?.length ?? 0} preguntas (20 pts). Revisa antes de guardar.`
          : "Propuesta redactada con IA. Revisa y ajusta antes de guardar.",
      );
      onCerrar();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "No se pudo generar la propuesta con IA. Inténtalo nuevamente.";
      setError(msg);
    }
  };

  return (
    <form onSubmit={(e) => void handleGenerar(e)} className="space-y-4 py-1">
      <div className="space-y-1.5">
        <Label htmlFor="ia-tema-tarea">Tema principal del {ETIQUETA_TIPO_ACTIVIDAD[tipo]} *</Label>
        <Input
          id="ia-tema-tarea"
          value={tema}
          onChange={(e) => setTema(e.target.value)}
          placeholder={
            esEvaluacion
              ? "Ej. Ecuaciones de primer grado y problemas cotidianos"
              : "Ej. Elaboración de una infografía sobre ecosistemas del Perú"
          }
          maxLength={200}
          disabled={asistir.isPending}
          autoFocus
        />
        {unidadTitulo && (
          <p className="text-muted-foreground text-xs">
            Unidad de contexto: <span className="font-medium">{unidadTitulo}</span>
          </p>
        )}
      </div>

      <div className={`grid grid-cols-1 gap-3 ${esEvaluacion ? "sm:grid-cols-2" : ""}`}>
        {esEvaluacion && (
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Cantidad de preguntas</Label>
            <SelectOption
              value={cantidadPreguntas}
              onSelect={setCantidadPreguntas}
              options={OPCIONES_CANTIDAD}
              disabled={asistir.isPending}
            />
          </div>
        )}

        <div className="space-y-1.5">
          <Label className="text-sm font-medium">Nivel de dificultad</Label>
          <SelectOption
            value={dificultad}
            onSelect={(val) => setDificultad(val as DificultadTareaIa)}
            options={OPCIONES_DIFICULTAD}
            disabled={asistir.isPending}
          />
        </div>
      </div>

      {esEvaluacion && (
        <div className="space-y-1.5">
          <Label className="text-sm font-medium">Tipos de pregunta a incluir</Label>
          <div className="flex flex-wrap gap-2">
            {TIPOS_PREGUNTA_CHIPS.map((chip) => {
              const activo = tiposPregunta.includes(chip.value);
              return (
                <button
                  key={chip.value}
                  type="button"
                  disabled={asistir.isPending}
                  onClick={() => toggleTipoPregunta(chip.value)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    activo
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
          <p className="text-muted-foreground text-[11px]">
            Los puntajes se ajustan automáticamente para sumar exactamente 20 puntos.
          </p>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="ia-indicaciones-tarea">Indicaciones adicionales (opcional)</Label>
        <Textarea
          id="ia-indicaciones-tarea"
          value={indicaciones}
          onChange={(e) => setIndicaciones(e.target.value)}
          placeholder="Ej. Enfócate en ejemplos de la vida diaria, incluye criterios claros de evaluación..."
          rows={3}
          maxLength={600}
          disabled={asistir.isPending}
        />
      </div>

      {tieneContenidoPrevio && (
        <div className="bg-muted/30 flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-xs">
          <span className="font-medium">¿Cómo aplicar la sugerencia?</span>
          <div className="inline-flex items-center gap-1 rounded-lg border p-0.5">
            <button
              type="button"
              onClick={() => setModo("complementar")}
              disabled={asistir.isPending}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                modo === "complementar"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {esEvaluacion ? "Mantener y sumar" : "Solo campos vacíos"}
            </button>
            <button
              type="button"
              onClick={() => setModo("reemplazar")}
              disabled={asistir.isPending}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                modo === "reemplazar"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Reemplazar todo
            </button>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="border-destructive/30 bg-destructive/10 text-destructive rounded-xl border px-3 py-2 text-xs font-medium"
        >
          {error}
        </div>
      )}

      <div className="flex items-center justify-end gap-2 border-t pt-3">
        <Button type="button" variant="outline" onClick={onCerrar} disabled={asistir.isPending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={asistir.isPending} className="gap-1.5">
          {asistir.isPending ? (
            <>
              <Spinner className="size-4" />
              Generando propuesta...
            </>
          ) : (
            <>
              <HugeiconsIcon icon={SparklesIcon} size={16} />
              Generar con IA
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

export interface ModalAsistenteIaTareaProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cursoSeccionId: string;
  tipo: TipoTarea;
  temaInicial: string;
  unidadTitulo?: string;
  tieneContenidoPrevio: boolean;
  onAplicar: (sugerencia: SugerenciaTareaIa, modo: ModoAplicacionTareaIa) => void;
}

export function ModalAsistenteIaTarea({
  open,
  onOpenChange,
  cursoSeccionId,
  tipo,
  temaInicial,
  unidadTitulo,
  tieneContenidoPrevio,
  onAplicar,
}: ModalAsistenteIaTareaProps) {
  const esEvaluacion = tipo === "cuestionario" || tipo === "examen";

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={esEvaluacion ? "Generar evaluación con IA" : "Redactar actividad con IA"}
      description={
        esEvaluacion
          ? "Crea un banco de preguntas vigesimal (20 pts) adaptado al curso y grado del aula."
          : "Redacta un título e instrucciones claras con criterios de evaluación para tus estudiantes."
      }
      icon={SparklesIcon}
      size="lg"
    >
      {open ? (
        <FormularioAsistenteIaTarea
          key={`${tipo}-${temaInicial}`}
          cursoSeccionId={cursoSeccionId}
          tipo={tipo}
          temaInicial={temaInicial}
          unidadTitulo={unidadTitulo}
          tieneContenidoPrevio={tieneContenidoPrevio}
          onAplicar={onAplicar}
          onCerrar={() => onOpenChange(false)}
        />
      ) : null}
    </Modal>
  );
}

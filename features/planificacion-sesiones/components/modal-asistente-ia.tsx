"use client";

import * as React from "react";
import { SparklesIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAreas, useAsistirPlanificacionIa, useCompetencias } from "../hooks";
import type { Bloque, ModoAplicacionIa, SugerenciaPlanificacionIa } from "../types";

const COMPETENCIA_AUTOMATICA = "__auto__";

function normalizarTexto(valor: string): string {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

interface SeccionAdicionalOpcion {
  cursoSeccionId: string;
  nombre: string;
}

interface Props {
  open: boolean;
  onOpenChange: (abierto: boolean) => void;
  bloque: Bloque;
  minutosBloque: number;
  otrasSecciones: SeccionAdicionalOpcion[];
  seccionesSeleccionadasIniciales: string[];
  temaInicial?: string;
  competenciaInicialId?: string;
  tieneContenidoPrevio: boolean;
  onAplicar: (
    sugerencia: SugerenciaPlanificacionIa,
    modo: ModoAplicacionIa,
    seccionesAdicionales: string[],
  ) => void;
}

function FormularioAsistente({
  bloque,
  minutosBloque,
  otrasSecciones,
  seccionesSeleccionadasIniciales,
  temaInicial,
  competenciaInicialId,
  tieneContenidoPrevio,
  onAplicar,
  onCerrar,
}: Omit<Props, "open" | "onOpenChange"> & { onCerrar: () => void }) {
  const [tema, setTema] = React.useState(temaInicial ?? "");
  const [competenciaId, setCompetenciaId] = React.useState(
    competenciaInicialId || COMPETENCIA_AUTOMATICA,
  );
  const [indicaciones, setIndicaciones] = React.useState("");
  const [seccionesAdicionales, setSeccionesAdicionales] = React.useState<string[]>(
    seccionesSeleccionadasIniciales,
  );
  const [modo, setModo] = React.useState<ModoAplicacionIa>(
    tieneContenidoPrevio ? "solo_vacios" : "reemplazar",
  );
  const [error, setError] = React.useState<string | null>(null);

  const seccionesOrdenadas = React.useMemo(
    () => [...otrasSecciones].sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
    [otrasSecciones],
  );
  const todasSeleccionadas =
    seccionesOrdenadas.length > 0 &&
    seccionesOrdenadas.every((s) => seccionesAdicionales.includes(s.cursoSeccionId));

  const alternarSeccion = (cursoSeccionId: string) => {
    setSeccionesAdicionales((prev) =>
      prev.includes(cursoSeccionId)
        ? prev.filter((id) => id !== cursoSeccionId)
        : [...prev, cursoSeccionId],
    );
  };

  const alternarTodas = () => {
    setSeccionesAdicionales(
      todasSeleccionadas ? [] : seccionesOrdenadas.map((s) => s.cursoSeccionId),
    );
  };

  const { data: areas = [] } = useAreas();
  const areaNormalizada = normalizarTexto(bloque.areaCurricular);
  const areaCatalogo = areas.find(
    (a) =>
      normalizarTexto(a.nombre) === areaNormalizada ||
      normalizarTexto(a.codigo) === areaNormalizada,
  );
  const areaCodigo = areaCatalogo?.codigo;
  const areaNombre = areaCatalogo?.nombre ?? bloque.areaCurricular;
  const { data: competencias = [] } = useCompetencias(areaCodigo);
  const competenciasActivas = React.useMemo(
    () => competencias.filter((c) => c.activo && c.tipo === "area"),
    [competencias],
  );

  const asistir = useAsistirPlanificacionIa();

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const temaLimpio = tema.trim();
    if (temaLimpio.length < 3) {
      setError("Escriba el tema o campo temático de la sesión (mínimo 3 caracteres).");
      return;
    }
    setError(null);
    asistir.mutate(
      {
        horarioId: bloque.horarioId,
        tema: temaLimpio,
        competenciaId: competenciaId !== COMPETENCIA_AUTOMATICA ? competenciaId : undefined,
        indicaciones: indicaciones.trim() || undefined,
      },
      {
        onSuccess: (respuesta) => {
          onAplicar(respuesta.sugerencia, modo, seccionesAdicionales);
          onCerrar();
        },
      },
    );
  };

  return (
    <form onSubmit={enviar} className="space-y-4" noValidate>
      <div className="bg-muted/50 border-border rounded-xl border px-3.5 py-2.5 text-xs">
        <p className="text-foreground font-medium">
          {areaNombre} · {bloque.gradoNombre} (Sección {bloque.seccionNombre})
        </p>
        <p className="text-muted-foreground mt-0.5">
          La IA completará la sesión CNEB ajustando los tiempos a {minutosBloque} minutos usando el
          catálogo real del colegio.
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="ia-tema">Tema o campo temático *</Label>
        <Input
          id="ia-tema"
          placeholder="Ej.: Divisibilidad en números naturales"
          maxLength={300}
          disabled={asistir.isPending}
          value={tema}
          onChange={(e) => setTema(e.target.value)}
        />
      </div>

      {competenciasActivas.length > 0 && (
        <div className="space-y-1.5">
          <Label htmlFor="ia-competencia">Competencia del área (opcional)</Label>
          <Select
            value={competenciaId}
            onValueChange={setCompetenciaId}
            disabled={asistir.isPending}
          >
            <SelectTrigger id="ia-competencia" className="w-full">
              <SelectValue placeholder="Dejar que la IA elija la más adecuada" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={COMPETENCIA_AUTOMATICA}>
                Dejar que la IA elija la más adecuada
              </SelectItem>
              {competenciasActivas.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="ia-indicaciones">Indicaciones o enfoque adicional (opcional)</Label>
        <Textarea
          id="ia-indicaciones"
          rows={3}
          maxLength={1500}
          disabled={asistir.isPending}
          placeholder="Ej.: Situación significativa de reparto en cooperativa, trabajo en equipo, usar hoja de cálculo..."
          value={indicaciones}
          onChange={(e) => setIndicaciones(e.target.value)}
        />
      </div>

      {seccionesOrdenadas.length > 0 && (
        <fieldset className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <legend className="text-sm font-medium">Secciones que usarán esta sesión</legend>
            <button
              type="button"
              disabled={asistir.isPending}
              onClick={alternarTodas}
              className="text-primary text-xs font-medium hover:underline disabled:opacity-50"
            >
              {todasSeleccionadas ? "Solo esta sección" : "Seleccionar todas"}
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled
              className="h-8 rounded-full px-3 text-xs opacity-100"
            >
              {bloque.seccionNombre} (actual)
            </Button>
            {seccionesOrdenadas.map((sec) => {
              const activa = seccionesAdicionales.includes(sec.cursoSeccionId);
              return (
                <Button
                  key={sec.cursoSeccionId}
                  type="button"
                  size="sm"
                  variant={activa ? "default" : "outline"}
                  disabled={asistir.isPending}
                  aria-pressed={activa}
                  className="h-8 rounded-full px-3 text-xs"
                  onClick={() => alternarSeccion(sec.cursoSeccionId)}
                >
                  {sec.nombre}
                </Button>
              );
            })}
          </div>
        </fieldset>
      )}

      {tieneContenidoPrevio && (
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">¿Cómo aplicar el borrador generado?</legend>
          <div className="grid grid-cols-2 gap-2" role="group">
            <Button
              type="button"
              size="sm"
              variant={modo === "solo_vacios" ? "default" : "outline"}
              disabled={asistir.isPending}
              aria-pressed={modo === "solo_vacios"}
              onClick={() => setModo("solo_vacios")}
            >
              Completar solo lo vacío
            </Button>
            <Button
              type="button"
              size="sm"
              variant={modo === "reemplazar" ? "default" : "outline"}
              disabled={asistir.isPending}
              aria-pressed={modo === "reemplazar"}
              onClick={() => setModo("reemplazar")}
            >
              Reemplazar borrador
            </Button>
          </div>
        </fieldset>
      )}

      {error && (
        <p role="alert" className="text-destructive text-xs font-medium">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2.5 pt-2">
        <Button
          type="button"
          variant="outline"
          className="min-h-10"
          disabled={asistir.isPending}
          onClick={onCerrar}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={asistir.isPending} className="min-h-10 gap-2">
          {asistir.isPending ? (
            <>
              <Spinner className="size-4" />
              Generando sesión...
            </>
          ) : (
            <>
              <HugeiconsIcon icon={SparklesIcon} className="size-4" />
              Autocompletar sesión
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

/** Modal que pide pocos datos al docente y autocompleta la hoja de la sesión con IA (RF-024). */
export function ModalAsistenteIa({ open, onOpenChange, ...resto }: Props) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Asistente IA de sesión de aprendizaje"
      description="Indique el tema principal y la IA propondrá el propósito, competencias, momentos didácticos, mapa visual y lista de cotejo."
      icon={SparklesIcon}
      size="lg"
    >
      {open && <FormularioAsistente {...resto} onCerrar={() => onOpenChange(false)} />}
    </Modal>
  );
}

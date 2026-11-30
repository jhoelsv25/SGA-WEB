import type { GuardarPlanificacionPayload, Momento } from "../types";
import { sumaMinutos } from "./index";

export type ClaveSeccion = "datos" | "competencias" | "evaluacion" | "secuencia";

export interface EstadoSeccion {
  clave: ClaveSeccion;
  etiqueta: string;
  listo: boolean;
}

const lleno = (t?: string | null) => Boolean(t && t.trim());

/** Qué secciones obligatorias de la sesión ya están completas, con palabras sencillas. */
export function estadoSecciones(
  f: GuardarPlanificacionPayload,
  minutosBloque: number,
): EstadoSeccion[] {
  const competencias = (f.competencias ?? []).filter((c) => c.competenciaId);
  const momentos = f.momentos ?? [];
  const todosLlenos = ["inicio", "desarrollo", "cierre"].every((m) =>
    lleno(momentos.find((x) => x.momento === m)?.actividades),
  );
  return [
    {
      clave: "datos",
      etiqueta: "Título y propósito",
      listo: lleno(f.titulo) && lleno(f.proposito),
    },
    {
      clave: "competencias",
      etiqueta: "Competencia y desempeños",
      listo: competencias.length > 0 && competencias.every((c) => c.desempenos.length > 0),
    },
    {
      clave: "evaluacion",
      etiqueta: "Evidencia, criterios e instrumento",
      listo:
        lleno(f.evidencia) &&
        (f.criterios ?? []).some((c) => lleno(c)) &&
        lleno(f.instrumentoCodigo),
    },
    {
      clave: "secuencia",
      etiqueta: "Inicio, desarrollo y cierre",
      listo: todosLlenos && sumaMinutos(momentos) === minutosBloque,
    },
  ];
}

export type CampoObligatorio =
  | "titulo"
  | "proposito"
  | "competencia"
  | "desempenos"
  | "evidencia"
  | "criterios"
  | "instrumento"
  | "minutos"
  | Momento;

/** Campos que faltan para publicar: se pintan en la hoja. */
export function camposQueFaltan(
  f: GuardarPlanificacionPayload,
  minutosBloque: number,
): Set<CampoObligatorio> {
  const competencias = (f.competencias ?? []).filter((c) => c.competenciaId);
  const momentos = f.momentos ?? [];
  const reglas: [CampoObligatorio, boolean][] = [
    ["titulo", !lleno(f.titulo)],
    ["proposito", !lleno(f.proposito)],
    ["competencia", competencias.length === 0],
    ["desempenos", competencias.length === 0 || competencias.some((c) => !c.desempenos.length)],
    ["evidencia", !lleno(f.evidencia)],
    ["criterios", !(f.criterios ?? []).some((c) => lleno(c))],
    ["instrumento", !lleno(f.instrumentoCodigo)],
    ["minutos", sumaMinutos(momentos) !== minutosBloque],
    ...(["inicio", "desarrollo", "cierre"] as const).map((m): [CampoObligatorio, boolean] => [
      m,
      !lleno(momentos.find((x) => x.momento === m)?.actividades),
    ]),
  ];
  return new Set(reglas.filter(([, falta]) => falta).map(([campo]) => campo));
}

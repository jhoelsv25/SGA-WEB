import type { EstadoAsistencia, EstadoMarcableDocente } from "../types";

export const MENU_ASISTENCIA_CLASE = "/admin/asistencia";
export const MENU_ASISTENCIA_SECCION = "/admin/asistencia-seccion";
export const MENU_MI_ASISTENCIA = "/admin/mi-asistencia";

export const ESTADOS_ASISTENCIA_CONFIG: Record<
  EstadoAsistencia,
  { label: string; tone: "success" | "warning" | "danger" | "info" }
> = {
  presente: { label: "Presente", tone: "success" },
  tardanza: { label: "Tardanza", tone: "warning" },
  falta: { label: "Falta", tone: "danger" },
  falta_justificada: { label: "Falta justificada", tone: "info" },
};

/** Cada estado con su color: verde presente, amarillo tardanza y rojo falta. */
export const OPCIONES_DOCENTE: {
  value: EstadoMarcableDocente;
  label: string;
  letra: string;
  activo: string;
  inactivo: string;
}[] = [
  {
    value: "presente",
    label: "Presente",
    letra: "P",
    activo: "border-emerald-600 bg-emerald-600 text-white shadow-sm",
    inactivo:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 hover:border-emerald-500 dark:text-emerald-300",
  },
  {
    value: "tardanza",
    label: "Tardanza",
    letra: "T",
    activo: "border-amber-400 bg-amber-400 text-amber-950 shadow-sm",
    inactivo:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 hover:border-amber-500 dark:text-amber-300",
  },
  {
    value: "falta",
    label: "Falta",
    letra: "F",
    activo: "border-red-600 bg-red-600 text-white shadow-sm",
    inactivo: "border-red-500/30 bg-red-500/10 text-red-700 hover:border-red-500 dark:text-red-300",
  },
];

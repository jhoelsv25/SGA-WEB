import {
  AlertCircleIcon,
  Award01Icon,
  BookOpen01Icon,
  Clock01Icon,
  InformationCircleIcon,
  Megaphone01Icon,
  Task01Icon,
} from "@hugeicons/core-free-icons";
import { formatRelativeTime } from "@/lib/formatters/date";
import { NOTIFICACION_TIPO_CONFIG } from "../constants";
import type { NotificacionItem, TipoNotificacion } from "../types";

export type CategoriaNotificacion =
  "libretas" | "tareas" | "aula" | "comunicados" | "sesiones" | "alertas" | "general";

export interface CategoriaNotificacionConfig {
  id: CategoriaNotificacion;
  label: string;
  ctaLabel: string;
  icon: typeof InformationCircleIcon;
  bgClass: string;
  badgeClass: string;
}

const CATEGORIAS_CONFIG: Record<CategoriaNotificacion, CategoriaNotificacionConfig> = {
  libretas: {
    id: "libretas",
    label: "Libretas",
    ctaLabel: "Ver libreta",
    icon: Award01Icon,
    bgClass:
      "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900",
    badgeClass: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
  },
  tareas: {
    id: "tareas",
    label: "Tareas",
    ctaLabel: "Ver tarea",
    icon: Task01Icon,
    bgClass:
      "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900",
    badgeClass: "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/20",
  },
  aula: {
    id: "aula",
    label: "Aula virtual",
    ctaLabel: "Ir al aula",
    icon: BookOpen01Icon,
    bgClass: "bg-sky-500/12 text-sky-600 dark:text-sky-400 border-sky-200 dark:border-sky-900",
    badgeClass: "bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/20",
  },
  comunicados: {
    id: "comunicados",
    label: "Comunicados",
    ctaLabel: "Ver comunicado",
    icon: Megaphone01Icon,
    bgClass:
      "bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900",
    badgeClass: "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/20",
  },
  sesiones: {
    id: "sesiones",
    label: "Sesiones",
    ctaLabel: "Ver sesión",
    icon: Clock01Icon,
    bgClass:
      "bg-violet-500/12 text-violet-600 dark:text-violet-400 border-violet-200 dark:border-violet-900",
    badgeClass: "bg-violet-500/12 text-violet-700 dark:text-violet-300 border-violet-500/20",
  },
  alertas: {
    id: "alertas",
    label: "Alertas",
    ctaLabel: "Revisar",
    icon: AlertCircleIcon,
    bgClass: "bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900",
    badgeClass: "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/20",
  },
  general: {
    id: "general",
    label: "General",
    ctaLabel: "Ver detalle",
    icon: InformationCircleIcon,
    bgClass: "bg-blue-500/12 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900",
    badgeClass: "bg-blue-500/12 text-blue-700 dark:text-blue-300 border-blue-500/20",
  },
};

/**
 * Deduce una categoría funcional clara a partir de la ruta, título y tipo de la notificación.
 */
export function getNotificacionCategoriaConfig(
  item: Pick<NotificacionItem, "tipo" | "titulo" | "enlaceUrl" | "comunicadoId">,
): CategoriaNotificacionConfig {
  const url = (item.enlaceUrl ?? "").toLowerCase();
  const titulo = item.titulo.toLowerCase();

  if (url.includes("libreta") || /\b(libreta|boleta)\b/.test(titulo)) {
    return CATEGORIAS_CONFIG.libretas;
  }
  if (
    url.includes("tarea") ||
    /\b(tarea|entrega|calificaci[oó]n|evaluaci[oó]n|examen)\b/.test(titulo)
  ) {
    return CATEGORIAS_CONFIG.tareas;
  }
  if (url.includes("aula-virtual") || /\b(material|publicaci[oó]n|aula)\b/.test(titulo)) {
    return CATEGORIAS_CONFIG.aula;
  }
  if (item.comunicadoId || url.includes("comunicado") || /\bcomunicado\b/.test(titulo)) {
    return CATEGORIAS_CONFIG.comunicados;
  }
  if (
    item.tipo === "recordatorio" ||
    url.includes("sesion") ||
    url.includes("mi-clase") ||
    /\b(sesi[oó]n|planificaci[oó]n|clase)\b/.test(titulo)
  ) {
    return CATEGORIAS_CONFIG.sesiones;
  }
  if (item.tipo === "alerta") {
    return CATEGORIAS_CONFIG.alertas;
  }
  return CATEGORIAS_CONFIG.general;
}

/**
 * Formatea la fecha de una notificación al formato de tiempo relativo en español.
 */
export function formatNotificacionFecha(fechaIso: string | null | undefined): string {
  if (!fechaIso) return "-";
  return formatRelativeTime(fechaIso, "Fecha no disponible");
}

/**
 * Obtiene la configuración visual según el tipo de notificación (compatibilidad).
 */
export function getNotificacionVisualConfig(tipo: TipoNotificacion) {
  return NOTIFICACION_TIPO_CONFIG[tipo] || NOTIFICACION_TIPO_CONFIG.informacion;
}

/**
 * Cuenta cuántas notificaciones no están leídas en una lista dada.
 */
export function contarNoLeidas(notificaciones: NotificacionItem[]): number {
  return notificaciones.filter((n) => !n.leida).length;
}

import { Award01Icon, Folder01Icon, Task01Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import type { TipoTarea } from "../../../types";

export const TIPOS_FILTRO_TAREA = [
  { value: "todos", label: "Todos los tipos" },
  { value: "trabajo", label: "Trabajos" },
  { value: "proyecto", label: "Proyectos" },
  { value: "cuestionario", label: "Cuestionarios" },
  { value: "examen", label: "Exámenes" },
];

export const ESTADOS_FILTRO_TAREA = [
  { value: "todos", label: "Todos los estados" },
  { value: "publicada", label: "Publicadas" },
  { value: "borrador", label: "Borradores" },
  { value: "cerrada", label: "Cerradas" },
];

export interface ConfigTipoTarea {
  icon: IconSvgElement;
  color: string;
  label: string;
  tone: "brand" | "info" | "danger" | "neutral";
}

export function obtenerConfigTipoTarea(tipo: TipoTarea): ConfigTipoTarea {
  switch (tipo) {
    case "trabajo":
      return {
        icon: Task01Icon,
        color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
        label: "Trabajo",
        tone: "brand",
      };
    case "proyecto":
      return {
        icon: Folder01Icon,
        color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
        label: "Proyecto",
        tone: "info",
      };
    case "cuestionario":
      return {
        icon: Task01Icon,
        color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
        label: "Cuestionario",
        tone: "brand",
      };
    case "examen":
      return {
        icon: Award01Icon,
        color: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
        label: "Examen",
        tone: "danger",
      };
    default:
      return {
        icon: Task01Icon,
        color: "bg-primary/10 text-primary border-primary/20",
        label: tipo,
        tone: "neutral",
      };
  }
}

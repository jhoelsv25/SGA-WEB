import type { IconSvgElement } from "@hugeicons/react";
import type { TipoPesoNota } from "../types";
import {
  ShieldCheckIcon,
  Audit01Icon,
  Clock02Icon,
  TeacherIcon,
  ComputerIcon,
  Award01Icon,
  SlidersHorizontalIcon,
  UserGroupIcon,
  Notification01Icon,
  UserCheck01Icon,
} from "@hugeicons/core-free-icons";

export interface ModuloInfo {
  label: string;
  icon: IconSvgElement;
}

export const MODULO_CONFIG: Record<string, ModuloInfo> = {
  permisos: {
    label: "Permisos por rol",
    icon: ShieldCheckIcon,
  },
  seguridad: {
    label: "Seguridad y Accesos",
    icon: ShieldCheckIcon,
  },
  auditoria: {
    label: "Bitácora y Auditoría",
    icon: Audit01Icon,
  },
  sesiones: {
    label: "Asistencia y Sesiones de Clase",
    icon: Clock02Icon,
  },
  supervision: {
    label: "Supervisión y Ausencias Docentes",
    icon: TeacherIcon,
  },
  aula_virtual: {
    label: "Aula Virtual y Calificación",
    icon: ComputerIcon,
  },
  libretas: {
    label: "Libretas del SIAGIE",
    icon: Award01Icon,
  },
  organizacion: {
    label: "Organización y Jornada Escolar",
    icon: SlidersHorizontalIcon,
  },
  consolidado: {
    label: "Consolidado y Ficha de Seguimiento",
    icon: Audit01Icon,
  },
  observacion: {
    label: "Observación de Aula",
    icon: TeacherIcon,
  },
  convivencia: {
    label: "Convivencia y Conducta",
    icon: UserGroupIcon,
  },
  asistencia: {
    label: "Asistencia y Marcación",
    icon: UserCheck01Icon,
  },
  configuracion: {
    label: "Tablas y Configuración",
    icon: SlidersHorizontalIcon,
  },
  notificaciones: {
    label: "Notificaciones y Alertas",
    icon: Notification01Icon,
  },
};

export * from "./dependencias";
export * from "./permisos-mapa";

/** Los pesos de la nota comparten prefijo y se editan juntos porque deben sumar 100 %. */
export const PREFIJO_PESO_NOTA = "nota.peso_";

export const PESOS_NOTA: { tipo: TipoPesoNota; etiqueta: string }[] = [
  { tipo: "examen", etiqueta: "Examen" },
  { tipo: "cuestionario", etiqueta: "Cuestionario" },
  { tipo: "trabajo", etiqueta: "Trabajo" },
  { tipo: "proyecto", etiqueta: "Proyecto" },
];

import { Books01Icon, Key01Icon, ListViewIcon } from "@hugeicons/core-free-icons";
import type { NavItem, NavSection } from "./types";

/** Las mismas direcciones que registra la API en Roles-Menú (RF-026). */
const TABLAS: readonly (readonly [slug: string, nombre: string])[] = [
  ["motivos-justificacion", "Motivos de justificación"],
  ["motivos-ausencia", "Motivos de ausencia del aula"],
  ["tipos-evento", "Tipos de evento"],
  ["tipos-observacion", "Tipos de observación"],
  ["gravedad-faltas", "Gravedad de las faltas"],
  ["parentescos", "Parentescos"],
  ["grados-instruccion", "Grados de instrucción"],
  ["condicion-docente", "Condición del docente"],
  ["niveles-logro", "Niveles de logro"],
  ["instrumentos-evaluacion", "Instrumentos de evaluación"],
  ["momentos-sesion", "Momentos de la sesión"],
  ["tipos-material", "Tipos de material"],
  ["referencias", "Referencias bibliográficas"],
];

export const RUTAS_TABLAS: readonly string[] = TABLAS.map(([slug]) => `/admin/tablas/${slug}`);

const opcionesDeTablas: NavItem[] = TABLAS.map(([slug, nombre]) => ({
  id: `admin-tabla-${slug}`,
  label: nombre,
  link: `/admin/tablas/${slug}`,
  icon: ListViewIcon,
  roles: ["admin"],
  description: `Tabla del sistema: ${nombre.toLowerCase()}`,
}));

/** RF-026 (HU1 y HU3): todas las listas que administra el colegio, en una sección. */
export const seccionTablasSistema: NavSection = {
  title: "Tablas del sistema",
  items: [
    ...opcionesDeTablas,
    {
      id: "admin-cargos",
      label: "Cargos",
      link: "/admin/cargos",
      icon: Key01Icon,
      roles: ["admin"],
      description: "Cargos del personal",
    },
    {
      id: "admin-catalogo-curricular",
      label: "Catálogo curricular",
      link: "/admin/catalogo-curricular",
      icon: Books01Icon,
      roles: ["admin"],
      description: "Competencias, capacidades, desempeños y enfoques transversales",
    },
  ],
};

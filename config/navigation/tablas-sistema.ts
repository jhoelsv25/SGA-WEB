import { Books01Icon, Key01Icon, ListViewIcon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import type { NavItem, NavSection } from "./types";

/** Las mismas direcciones que registra la API en Roles-Menú (RF-026). */
export const RUTA_TABLAS_SISTEMA = "/admin/tablas";

const TABLAS: readonly (readonly [slug: string, nombre: string, descripcion: string])[] = [
  [
    "motivos-justificacion",
    "Motivos de justificación",
    "Opciones al justificar una sesión o una inasistencia.",
  ],
  [
    "motivos-ausencia",
    "Motivos de ausencia del aula",
    "Motivos para registrar salidas o ausencias del aula.",
  ],
  ["tipos-evento", "Tipos de evento", "Eventos del calendario y cuáles suspenden las clases."],
  ["tipos-observacion", "Tipos de observación", "Clasificación de las observaciones de aula."],
  [
    "gravedad-faltas",
    "Gravedad de las faltas",
    "Niveles que se usan al registrar incidencias de conducta.",
  ],
  ["parentescos", "Parentescos", "Relaciones entre estudiantes, apoderados y familiares."],
  [
    "grados-instruccion",
    "Grados de instrucción",
    "Niveles de formación disponibles en las fichas personales.",
  ],
  ["condicion-docente", "Condición del docente", "Condiciones laborales de la ficha docente."],
  ["niveles-logro", "Niveles de logro", "Escala que se utiliza al registrar niveles de logro."],
  [
    "instrumentos-evaluacion",
    "Instrumentos de evaluación",
    "Instrumentos disponibles al planificar una sesión.",
  ],
  ["momentos-sesion", "Momentos de la sesión", "Etapas que se usan al planificar una sesión."],
  [
    "tipos-material",
    "Tipos de material",
    "Clasificación de los recursos y materiales del aula virtual.",
  ],
  [
    "referencias",
    "Referencias bibliográficas",
    "Referencias que se ofrecen al preparar una planificación.",
  ],
];

export const RUTAS_TABLAS: readonly string[] = TABLAS.map(([slug]) => `/admin/tablas/${slug}`);

type OpcionTablaSistema = NavItem & { icon: IconSvgElement };

const opcionesDeTablas: OpcionTablaSistema[] = TABLAS.map(([slug, nombre, descripcion]) => ({
  id: `admin-tabla-${slug}`,
  label: nombre,
  link: `/admin/tablas/${slug}`,
  icon: ListViewIcon,
  roles: ["admin"],
  description: descripcion,
}));

/** RF-026 (HU1 y HU3): todas las listas que administra el colegio, en una sección. */
export const seccionTablasSistema = {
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
} satisfies NavSection;

export const gruposTablasSistema = [
  {
    nombre: "Asistencia y convivencia",
    rutas: [
      "/admin/tablas/motivos-justificacion",
      "/admin/tablas/motivos-ausencia",
      "/admin/tablas/tipos-observacion",
      "/admin/tablas/gravedad-faltas",
    ],
  },
  {
    nombre: "Personas y personal",
    rutas: [
      "/admin/tablas/parentescos",
      "/admin/tablas/grados-instruccion",
      "/admin/tablas/condicion-docente",
      "/admin/cargos",
    ],
  },
  {
    nombre: "Planificación y evaluación",
    rutas: [
      "/admin/tablas/niveles-logro",
      "/admin/tablas/instrumentos-evaluacion",
      "/admin/tablas/momentos-sesion",
      "/admin/tablas/referencias",
      "/admin/catalogo-curricular",
    ],
  },
  {
    nombre: "Calendario y aula virtual",
    rutas: ["/admin/tablas/tipos-evento", "/admin/tablas/tipos-material"],
  },
] as const;

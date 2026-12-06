import type { VariableSistema, VariableTipo } from "../types";

export type TipoDependenciaTabla = "roles" | "motivo_justificacion";

export interface DependenciaVariable {
  tabla: TipoDependenciaTabla;
  etiqueta: string;
  placeholder: string;
  searchPlaceholder: string;
  emptyMessage: string;
  permiteVacio: boolean;
}

const VARIABLES_ROL_LISTA: ReadonlySet<string> = new Set([
  "sesion.roles_firma_contingencia",
  "tablas.roles_administran",
  "materiales.aprobar_cambio_fecha",
]);

const VARIABLE_MOTIVOS_DOCUMENTO = "sesion.justificacion_motivos_con_documento";

const VARIABLES_VACIO_PERMITIDO: ReadonlySet<string> = new Set([
  "sesion.roles_firma_contingencia",
  "institucion.lema_anual",
]);

export const ETIQUETA_TIPO_VARIABLE: Record<VariableTipo, string> = {
  texto: "Texto",
  entero: "Entero",
  decimal: "Decimal",
  booleano: "Interruptor",
  fecha: "Fecha",
  hora: "Hora",
  lista: "Lista",
};

/** Separa y limpia valores guardados como lista separada por comas. */
export function separarLista(valor: string): string[] {
  return valor
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Indica si una variable puede guardarse vacía según su regla de negocio. */
export function permiteVacioVariable(codigo: string): boolean {
  return VARIABLES_VACIO_PERMITIDO.has(codigo);
}

/** Determina si la variable depende de una tabla del sistema para mostrar un selector múltiple. */
export function obtenerDependenciaTabla(
  variable: Pick<VariableSistema, "codigo" | "tipo">,
): DependenciaVariable | null {
  if (variable.tipo !== "lista") return null;

  if (variable.codigo.startsWith("permiso.") || VARIABLES_ROL_LISTA.has(variable.codigo)) {
    return {
      tabla: "roles",
      etiqueta: "Roles",
      placeholder: "Agregar o quitar roles...",
      searchPlaceholder: "Buscar rol...",
      emptyMessage: "No se encontraron roles.",
      permiteVacio: permiteVacioVariable(variable.codigo),
    };
  }

  if (variable.codigo === VARIABLE_MOTIVOS_DOCUMENTO) {
    return {
      tabla: "motivo_justificacion",
      etiqueta: "Motivos",
      placeholder: "Agregar o quitar motivos...",
      searchPlaceholder: "Buscar motivo...",
      emptyMessage: "No se encontraron motivos.",
      permiteVacio: permiteVacioVariable(variable.codigo),
    };
  }

  return null;
}

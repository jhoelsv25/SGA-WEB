export type ClaveCatalogo =
  | "motivo_justificacion"
  | "motivo_ausencia"
  | "tipo_evento"
  | "tipo_observacion"
  | "gravedad_falta"
  | "parentesco"
  | "grado_instruccion"
  | "condicion_docente"
  | "nivel_logro"
  | "instrumento"
  | "momento_didactico"
  | "tipo_material"
  | "referencia";

export interface ValorCatalogo {
  id: string;
  codigo: string;
  nombre: string;
  orden: number;
  vigenteDesde: string | null;
  vigenteHasta: string | null;
  activo: boolean;
  suspendeClases: boolean;
  /** Activo y dentro de su vigencia: se puede elegir hoy. */
  disponible: boolean;
}

export interface TablaSistema {
  clave: ClaveCatalogo;
  nombre: string;
  nota: string | null;
  admiteNuevos: boolean;
  conSuspension: boolean;
  puedeEditar: boolean;
  valores: ValorCatalogo[];
}

export interface ValorInput {
  nombre?: string;
  orden?: number;
  /** `null` quita la fecha. */
  vigenteDesde?: string | null;
  vigenteHasta?: string | null;
  activo?: boolean;
  suspendeClases?: boolean;
}

export interface ValorGuardado {
  mensaje: string;
}

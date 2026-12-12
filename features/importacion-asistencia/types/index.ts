export type EstadoImportacion = "borrador" | "confirmada" | "cerrada" | "reemplazada";
export type EstadoDia = "sin_marcas" | "puntual" | "tardanza" | "sin_entrada" | "sin_referencia";

export interface ImportacionResumen {
  id: string;
  codigo: string;
  mes: string;
  estado: EstadoImportacion;
  nombreArchivo: string;
  creadaEn: string;
  confirmadaEn: string | null;
  cerradaEn: string | null;
}

export interface DiaImportado {
  fecha: string;
  marcas: string[];
  entrada: string | null;
  salida: string | null;
  entradaEsperada: string | null;
  salidaEsperada: string | null;
  minutosTardanza: number;
  estado: EstadoDia;
  noLaborable: boolean;
}

export interface TotalesTardanza {
  tardanzas: number;
  minutosTotales: number;
  diasDescuento: number;
  tardanzasSueltas: number;
  minutosSueltas: number;
}

export interface EmpleadoImportado {
  codigo: string;
  nombreReloj: string;
  persona: { id: string; nombre: string; tipo: "docentes" | "administrativos" } | null;
  ignorado: boolean;
  motivoIgnorado: string | null;
  dias: DiaImportado[];
  totales: TotalesTardanza;
}

export interface DetalleImportacion {
  id: string;
  codigo: string;
  estado: EstadoImportacion;
  mes: string;
  periodoDesde: string;
  periodoHasta: string;
  nombreArchivo: string;
  hoja: string;
  tardanzasParaDescuento: number;
  confirmadaAnterior: { id: string; codigo: string; estado: EstadoImportacion } | null;
  empleados: EmpleadoImportado[];
  fechas: { fecha: string; diaSemana: number; noLaborable: boolean }[];
  resumen: {
    empleados: number;
    vinculados: number;
    sinVincular: number;
    ignorados: number;
    conTardanza: number;
  };
  advertencias: string[];
}

export interface PersonaBuscada {
  personaId: string;
  documento: string;
  nombreCompleto: string;
  grupos: string[];
}

export interface VincularPayload {
  codigo: string;
  /** `null` ignora al empleado; sin valor quita el vínculo. */
  personaId?: string | null;
  guardarEnPersona?: boolean;
}

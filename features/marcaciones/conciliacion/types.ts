import type { Sesion } from "@/features/sesiones/types";
import type { MarcacionApi } from "../types";

export interface MarcaReloj {
  hora: string;
  estado: string;
  motivo: string | null;
}

export interface PersonaConciliada {
  personaId: string;
  nombreCompleto: string;
  tipoPersona: "docentes" | "administrativos";
  entrada: MarcacionApi | null;
  salida: MarcacionApi | null;
  reloj: MarcaReloj[];
  sesiones: Sesion[];
  observaciones: string[];
}

export interface Conciliacion {
  fecha: string;
  esHoy: boolean;
  personas: PersonaConciliada[];
  marcasSinPersona: (MarcaReloj & { codigo: string })[];
  sincronizaciones: { relojSerie: string; ultimaMarca: string; ultimaSincronizacion: string }[];
}

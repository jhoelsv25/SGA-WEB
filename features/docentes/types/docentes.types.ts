import type {
  CreatePersonaInput,
  DarBajaFichaActualInput,
  Persona,
} from "../../personas/types/personas.types";

export type TipoContrato = "nombrado" | "contratado" | "destacado" | "encargado" | "practicante";
export type JornadaHoras = 20 | 24 | 30 | 40;
export type EstadoDocente = "activo" | "licencia" | "cesado";

export interface DocenteUsuarioSummary {
  id: string;
  nombreUsuario: string;
  estado: string;
}

export interface DocenteCredencialSummary {
  id: string;
  codigo: string;
  activa: boolean;
}

export interface Docente {
  id: string;
  codigo: string;
  personaId: string;
  persona: Persona;
  especialidad?: string | null;
  tituloProfesional?: string | null;
  colegiosAnteriores?: string | null;
  tipoContrato: TipoContrato;
  jornadaHoras: JornadaHoras;
  fechaIngreso: string;
  fechaCese?: string | null;
  estado: EstadoDocente;
  firmaUrl?: string | null;
  cargoVigente?: string | null;
  usuario?: DocenteUsuarioSummary | null;
  credencial?: DocenteCredencialSummary | null;
  creadoEn: string;
  actualizadoEn: string;
}

export interface PaginatedDocentesResponse {
  data: Docente[];
  nextCursor: string | null;
  hasMore: boolean;
  limit: number;
}

export interface DocenteQueryParams {
  cursor?: string | null;
  limit?: number;
  search?: string;
  tipoContrato?: TipoContrato;
  estado?: EstadoDocente;
}

export interface ResumenDocentesResponse {
  total: number;
  activos: number;
  licencia: number;
  cesados: number;
  nombrados: number;
  contratados: number;
  practicantes: number;
}

export interface CreateDocenteInput {
  personaId?: string;
  nuevaPersona?: CreatePersonaInput;
  /** RF-007 V4: baja de la otra ficha académica vigente (cambio de condición). */
  darBajaFichaActual?: DarBajaFichaActualInput;
  codigo?: string;
  especialidad?: string;
  tituloProfesional?: string;
  tipoContrato: TipoContrato;
  jornadaHoras: JornadaHoras;
  fechaIngreso: string;
  cargoId?: string;
  firmaUrl?: string;
}

export interface CreateDocenteResponse {
  docente: Docente;
  tempPassword?: string | null;
  credencial: {
    codigo: string;
    pin: string;
  };
}

export interface UpdateDocenteInput {
  especialidad?: string;
  tituloProfesional?: string;
  colegiosAnteriores?: string;
  tipoContrato?: TipoContrato;
  jornadaHoras?: JornadaHoras;
  fechaIngreso?: string;
  fechaCese?: string;
  estado?: EstadoDocente;
  firmaUrl?: string;
  celular?: string;
  telefono?: string;
  correo?: string;
  fechaNacimiento?: string;
  direccion?: string;
  distrito?: string;
  fotoUrl?: string;
  motivo?: string;
}

export interface CesarDocenteInput {
  fechaCese: string;
  motivo?: string;
}

export type VistaDetalleDocente =
  | "resumen"
  | "secciones"
  | "horario"
  | "sesiones"
  | "notas"
  | "observaciones"
  | "historico"
  | "todo";

export interface DocenteDetalle {
  docente: Docente;
  anioAcademico: { id: string; anio: number; estado: string } | null;
  conteos?: {
    cursos: number;
    tutorias: number;
    horasPlan: number;
    bloquesHorario: number;
    notasHorario: number;
    observacionesAula: number;
  };
  cargaActual: Array<{
    cursoSeccionId: string;
    cursoNombre: string;
    colorHex: string | null;
    seccionId: string;
    gradoId: string;
    gradoNumero: number;
    gradoNombre: string;
    seccionNombre: string;
    horasSemanales: number;
    totalEstudiantes: number;
  }>;
  tutorias: Array<{
    seccionId: string;
    gradoId: string;
    gradoNumero: number;
    gradoNombre: string;
    seccionNombre: string;
    aula: string | null;
    totalEstudiantes: number;
  }>;
  horarioSemanal: Array<{
    id: string;
    diaSemana: number;
    horaInicio: string;
    horaFin: string;
    cursoNombre: string;
    colorHex: string | null;
    seccionId: string;
    gradoId: string;
    gradoNumero: number;
    seccionNombre: string;
    aula: string | null;
  }>;
  resumenSesiones: {
    total: number;
    cumplidas: number;
    parciales: number;
    noCumplidas: number;
    justificadas: number;
    pendientes: number;
    minutosPerdidos: number;
  };
  ultimasSesiones: Array<{
    id: string;
    fecha: string;
    horaInicio: string;
    horaFin: string;
    cursoNombre: string;
    seccionNombre: string;
    estado: string;
    tema: string | null;
    proposito?: string | null;
    evidencia?: string | null;
    observaciones?: string | null;
    justificacion?: string | null;
    planificada?: boolean;
    minutosPerdidos: number;
  }>;
  ultimasObservaciones: Array<{
    id: string;
    fecha: string;
    horaInicio: string;
    horaFin: string;
    cursoNombre: string;
    seccionNombre: string;
    estado: string;
  }>;
  observacionesHorario?: Array<{
    id: string;
    seccionId: string;
    horarioId: string | null;
    fechaClase?: string | null;
    diaSemana: number | null;
    horaInicio: string | null;
    horaFin: string | null;
    cursoNombre: string | null;
    seccionNombre: string;
    tipo: "nota" | "observacion" | "cambio";
    contenido: string;
    documentoUrl: string | null;
    autorNombre: string;
    autorRol: string | null;
    creadoEn: string;
  }>;
}

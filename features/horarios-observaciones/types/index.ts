export type TipoObservacionHorario = "nota" | "observacion" | "cambio";

export interface BloqueObservacionContexto {
  id: string;
  diaSemana: number;
  fechaClase?: string | null;
  horaInicio: string;
  horaFin: string;
  cursoNombre?: string | null;
}

export interface ObservacionHorario {
  id: string;
  seccionId: string;
  horarioId: string | null;
  fechaClase: string | null;
  diaSemana: number | null;
  horaInicio: string | null;
  horaFin: string | null;
  cursoNombre: string | null;
  seccionNombre?: string | null;
  tipo: TipoObservacionHorario;
  contenido: string;
  documentoUrl: string | null;
  autorId: string;
  autorNombre: string;
  autorRol: string | null;
  creadoEn: string;
}

export interface CrearObservacionHorarioPayload {
  horarioId?: string;
  fechaClase?: string;
  tipo?: TipoObservacionHorario;
  contenido: string;
  documentoUrl?: string;
}

export interface ObservacionesHorarioQueryParams {
  page?: number;
  limit?: number;
  tipo?: TipoObservacionHorario;
  curso?: string;
  seccionId?: string;
  horarioId?: string;
  mes?: string;
  search?: string;
}

export interface PaginatedObservacionesHorarioResponse {
  data: ObservacionHorario[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filtros: {
    cursos: string[];
    secciones: Array<{ id: string; nombre: string }>;
    meses: string[];
  };
}

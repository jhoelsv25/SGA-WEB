export type TipoObservacionHorario = "nota" | "observacion" | "cambio";

export interface BloqueObservacionContexto {
  id: string;
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
  cursoNombre?: string | null;
}

export interface ObservacionHorario {
  id: string;
  seccionId: string;
  horarioId: string | null;
  diaSemana: number | null;
  horaInicio: string | null;
  horaFin: string | null;
  cursoNombre: string | null;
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
  tipo?: TipoObservacionHorario;
  contenido: string;
  documentoUrl?: string;
}

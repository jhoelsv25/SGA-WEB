/** Código de la tabla del sistema «Tipos de evento» (RF-026). */
export type TipoEvento = string;

export interface EventoCalendario {
  id: string;
  anioAcademicoId: string;
  titulo: string;
  descripcion: string | null;
  tipo: TipoEvento;
  fechaInicio: string;
  fechaFin: string;
  suspendeClases: boolean;
  /** Sin clases, pero docentes y auxiliares trabajan. */
  personalLabora: boolean;
  mensaje?: string;
  /** Feriado nacional del catálogo: no se edita aquí; se da de baja en «Feriados». */
  nacional?: boolean;
}

export interface CalendarioConsulta {
  anioAcademicoId: string;
  anio: number;
  desde: string;
  hasta: string;
  eventos: EventoCalendario[];
  diasSinClases: string[];
}

export interface GuardarEventoPayload {
  titulo: string;
  descripcion?: string;
  tipo: TipoEvento;
  fechaInicio: string;
  fechaFin: string;
  suspendeClases?: boolean;
  personalLabora?: boolean;
  anioAcademicoId?: string;
}

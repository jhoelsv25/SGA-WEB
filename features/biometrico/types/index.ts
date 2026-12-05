export interface CodigoBiometricoApi {
  personaId: string;
  nombreCompleto: string;
  codigoBiometrico: string | null;
  mensaje: string;
}

export interface HoraProgramada {
  /** HH:mm, 24 horas */
  hora: string;
  /** 1 = lunes … 7 = domingo, separados por coma */
  dias: string;
  activa: boolean;
}

export interface ProgramacionBiometrico {
  horarios: HoraProgramada[];
  actualizadoEn: string | null;
  mensaje: string;
}

export interface SincronizacionReloj {
  relojSerie: string;
  ultimaMarca: string;
  ultimaSincronizacion: string;
  equipo: string | null;
}

/** Acciones sobre un equipo del programa del reloj (`/biometrico/equipos/:id/<accion>`). */
export type AccionEquipoAgente = "aprobar" | "rechazar" | "revocar";

/** Marca del reloj que no se pudo convertir en asistencia (`GET /biometrico/marcas-rechazadas`). */
export interface MarcaRechazada {
  id: string;
  relojSerie: string;
  codigoUsuario: string;
  /** Hora local del reloj, "YYYY-MM-DD HH:mm:ss". */
  fechaHora: string;
  motivo: string | null;
  /** Equipo de la última sincronización de ese reloj, si se conoce. */
  equipo: string | null;
}

export interface MarcasRechazadasPagina {
  datos: MarcaRechazada[];
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
}

export interface FiltrosMarcasRechazadas {
  desde?: string;
  hasta?: string;
  motivo?: string;
  codigo?: string;
  pagina?: number;
  limite?: number;
}

export interface ResumenMarcasRechazadas {
  desde: string;
  hasta: string;
  total: number;
  porMotivo: { motivo: string | null; total: number }[];
  porCodigo: { codigoUsuario: string; total: number; sinPersona: number }[];
}

export interface ReprocesarMarcasResultado {
  reabiertas: number;
  procesadas: number;
  rechazadas: number;
  enEspera: number;
}

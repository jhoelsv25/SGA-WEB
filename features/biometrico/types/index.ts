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

/** Estado de un usuario del reloj frente a las personas del SGA (`GET /biometrico/usuarios-reloj`). */
export type EstadoUsuarioReloj =
  | "coincide"
  | "sin_persona"
  | "no_coincide"
  | "deshabilitado"
  | "fuera_del_reloj"
  | "persona_sin_reloj";

export type FiltroEstadoUsuarioReloj = "todos" | Exclude<EstadoUsuarioReloj, "coincide">;

export interface PersonaDelReloj {
  id: string;
  nombreCompleto: string;
  tipo: "docente" | "administrativo" | "otro";
}

export interface UsuarioReloj {
  /** Nulo si la fila viene solo del SGA (`persona_sin_reloj` sin reloj elegido). */
  relojSerie: string | null;
  codigo: string;
  nombreReloj: string | null;
  /** 0 usuario, 3 administrador del reloj. */
  privilegio: number;
  habilitado: boolean;
  enReloj: boolean;
  vistoEn: string | null;
  persona: PersonaDelReloj | null;
  /** 0 a 1; nulo si falta alguno de los dos nombres. */
  puntajeNombre: number | null;
  estado: EstadoUsuarioReloj;
}

export interface FiltrosUsuariosReloj {
  relojSerie?: string;
  estado?: FiltroEstadoUsuarioReloj;
  busqueda?: string;
  pagina?: number;
  limite?: number;
}

export interface Paginado<T> {
  datos: T[];
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
}

export type UsuariosRelojPagina = Paginado<UsuarioReloj>;

export interface ResumenUsuariosReloj {
  totalUsuarios: number;
  coinciden: number;
  sinPersona: number;
  noCoinciden: number;
  deshabilitados: number;
  fueraDelReloj: number;
  personasSinReloj: number;
  personasSinCodigo: number;
  ultimaLectura: string | null;
}

export interface PersonaSinCodigo {
  personaId: string;
  nombreCompleto: string;
  documento: string;
  tipo: "docente" | "administrativo";
}

export type PersonasSinCodigoPagina = Paginado<PersonaSinCodigo>;

export type TipoEquipo = "kiosko";
export type PropositoEquipo = "marcacion" | "sesiones";
export type UsuarioPermitido = "estudiantes" | "docentes" | "administrativos";

/** Computadora que pidió ser kiosko: el código no cambia, el nombre sí. */
export interface ComputadoraKiosko {
  codigo: string;
  nombre: string | null;
}

export interface Equipo {
  id: string;
  nombre: string;
  ubicacion: string;
  tipo: TipoEquipo;
  proposito: PropositoEquipo;
  usuariosPermitidos: UsuarioPermitido[] | string;
  numeroSerie?: string | null;
  activo: boolean;
  autorizado?: boolean;
  tokenAutorizado?: boolean;
  autorizadoEn?: string | null;
  autorizadoPor?: string | null;
  autorizadoPorId?: string | null;
  createdAt?: string;
  updatedAt?: string;
  creadoEn?: string;
  actualizadoEn?: string;
  /** Computadora que hoy opera el kiosko. */
  computadora?: ComputadoraKiosko | null;
}

export interface CreateEquipoPayload {
  nombre: string;
  ubicacion: string;
  tipo: TipoEquipo;
  proposito: PropositoEquipo;
  usuariosPermitidos: UsuarioPermitido[] | string;
  numeroSerie?: string | null;
  activo?: boolean;
}

export interface UpdateEquipoPayload {
  nombre?: string;
  ubicacion?: string;
  tipo?: TipoEquipo;
  proposito?: PropositoEquipo;
  usuariosPermitidos?: UsuarioPermitido[] | string;
  numeroSerie?: string | null;
  activo?: boolean;
}

export interface AutorizarEquipoResponse {
  message: string;
  equipo: Equipo;
}

export interface ValidarEquipoResponse {
  valido: boolean;
  /** Nombre y código de la computadora, los mismos de «Aprobación de dispositivos». */
  computadora?: { nombre: string; codigo: string };
  mensaje?: string;
  message?: string;
  equipo?: {
    id: string;
    nombre: string;
    ubicacion: string;
    tipo: TipoEquipo;
    proposito: PropositoEquipo;
    usuariosPermitidos: UsuarioPermitido[] | string;
  };
}

export interface EstadoSolicitudKiosko {
  codigo: string;
  /** Número visible del equipo, por orden de llegada. */
  numero: number;
  estado: number;
}

export interface SolicitudKiosko extends EstadoSolicitudKiosko {
  id: string;
  equipoId?: string | null;
  equipoNombre?: string | null;
  /** Nombre dado a la computadora. */
  nombre?: string | null;
  /** Hoy funciona como kiosko: no fue reemplazada ni desactivada. */
  vigente?: boolean;
  ubicacion?: string | null;
  proposito?: string | null;
  usuariosPermitidos?: string | null;
  ultimoAcceso?: string | null;
  solicitadoEn: string;
  ultimaConsultaEn: string;
  resueltoEn?: string | null;
}

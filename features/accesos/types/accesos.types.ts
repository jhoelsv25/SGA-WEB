export interface PersonaEncontrada {
  personaId: string;
  documento: string;
  nombreCompleto: string;
  grupos: string[];
}

export interface ClaveMarcado {
  codigo: string;
  /** La API la entrega una sola vez, al asignarla. */
  verificacion: string;
}

export interface ClaveGenerada extends ClaveMarcado {
  personaId: string;
  documento: string;
  nombreCompleto: string;
}

export interface GeneracionClaves {
  generadas: ClaveGenerada[];
  /** Personal sin carné activo, que aún no recibe código. */
  sinCarne: number;
}

export interface AccesosPersona extends PersonaEncontrada {
  codigoBiometrico: string | null;
  /** RF-010 V9: solo el personal marca con código y verificación. */
  esPersonal: boolean;
  credencial: {
    codigo: string;
    tienePin: boolean;
    emitidaEn: string;
    /** Segundos que faltan para que se levante el bloqueo por PIN errado (0: sin bloqueo). */
    segundosBloqueo: number;
    codigoMarcado: string | null;
  } | null;
  cuenta: {
    id: string;
    nombreUsuario: string;
    estado: string;
    esAdministrador: boolean;
  } | null;
}

export type TipoSolicitudAcceso =
  "restablecer_contrasena" | "desbloqueo_pin" | "nuevo_carne" | "codigo_biometrico";

export type EstadoSolicitudAcceso = "pendiente" | "atendida" | "rechazada";

export interface SolicitudAcceso {
  id: string;
  tipo: TipoSolicitudAcceso;
  personaId: string;
  usuarioId: string | null;
  nombreCompleto: string;
  documento: string;
  nombreUsuario: string | null;
  estado: EstadoSolicitudAcceso;
  detalle: Record<string, unknown> | null;
  observacion: string | null;
  atendidoPorId: string | null;
  atendidoPorNombre: string | null;
  atendidoEn: string | null;
  creadoEn: string;
}

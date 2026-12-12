export type SeccionPerfil = "persona" | "docente" | "estudiante" | "apoderado";

export type DatosSeccion = Record<string, string | number | boolean | null>;

export interface MiPerfil {
  persona: DatosSeccion;
  fichas: Record<Exclude<SeccionPerfil, "persona">, DatosSeccion | null>;
  cuenta: {
    nombreUsuario: string;
    estado: string;
    ultimoAcceso: string | null;
    rol: string;
  } | null;
  editable: Record<SeccionPerfil, string[]>;
}

export type CambiosPerfil = Partial<Record<SeccionPerfil, Record<string, string | null>>>;

export interface RespuestaActualizarPerfil {
  mensaje: string;
  perfil: MiPerfil;
}

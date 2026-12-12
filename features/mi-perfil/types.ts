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
  /** Datos críticos propios: editables solo con el permiso `permiso.perfil.datos_criticos`. */
  criticos: { editables: boolean; campos: string[] };
}

export type CambiosPerfil = Partial<Record<SeccionPerfil, Record<string, string | null>>> & {
  /** Obligatorio cuando se corrigen datos críticos. */
  motivo?: string;
};

export interface RespuestaActualizarPerfil {
  mensaje: string;
  perfil: MiPerfil;
}

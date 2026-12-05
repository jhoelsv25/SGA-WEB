export const MENSAJE_CODIGO_BIOMETRICO =
  "El código biométrico solo admite letras y números (máximo 20).";

export const MAX_HORAS_PROGRAMACION = 24;

export const DIAS_SEMANA = [
  { valor: "1", corto: "L", largo: "Lunes" },
  { valor: "2", corto: "M", largo: "Martes" },
  { valor: "3", corto: "X", largo: "Miércoles" },
  { valor: "4", corto: "J", largo: "Jueves" },
  { valor: "5", corto: "V", largo: "Viernes" },
  { valor: "6", corto: "S", largo: "Sábado" },
  { valor: "7", corto: "D", largo: "Domingo" },
] as const;

export const DIAS_LABORABLES = "1,2,3,4,5";

/** Horas sin sincronizar a partir de las cuales se avisa. */
export const HORAS_AVISO_SIN_SINCRONIZAR = 24;

export const ACCION_EQUIPO_AGENTE_TEXTOS = {
  aprobar: {
    titulo: "Aprobar equipo",
    descripcion: "El programa del reloj podrá enviar marcas desde este equipo.",
    confirmar: "Sí, aprobar",
    exito: "Equipo aprobado.",
  },
  rechazar: {
    titulo: "Rechazar equipo",
    descripcion: "El programa del reloj no podrá enviar marcas desde este equipo.",
    confirmar: "Sí, rechazar",
    exito: "Solicitud rechazada.",
  },
  revocar: {
    titulo: "Revocar equipo",
    descripcion: "El equipo dejará de poder enviar marcas de inmediato.",
    confirmar: "Sí, revocar",
    exito: "Equipo revocado.",
  },
} as const;

/** Parte del motivo con el que el procesador rechaza un código que no corresponde a nadie. */
export const FRAGMENTO_MOTIVO_SIN_PERSONA = "no corresponde a ninguna persona";

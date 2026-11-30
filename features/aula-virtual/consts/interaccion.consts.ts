import type { TipoModeracion } from "../types";

export const LIMITE_ADJUNTO_BYTES = 10 * 1024 * 1024; // 10 MB
export const LIMITE_EDICION_MS = 15 * 60 * 1000; // 15 minutos
export const MAX_ARCHIVOS_PUBLICACION_MURO = 5;
export const MAX_ADJUNTOS_PUBLICACION_MURO = 8;
export const ACCEPT_ADJUNTO_INTERACCION =
  ".pdf,.png,.jpg,.jpeg,.webp,.gif,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.mp4,.webm,.mp3,.wav,.m4a";

export const MENSAJES_VALIDACION = {
  VACIO: "Escriba un texto o agregue un adjunto.",
  ADJUNTO_PESADO: "El adjunto supera el máximo de 10 MB.",
  FORMATO_NO_PERMITIDO:
    "Formato no permitido. Se aceptan imágenes, PDF, Office (Word, Excel, PowerPoint), texto, audio o video corto.",
  EDICION_FUERA_DE_PLAZO: "Solo puede editar dentro de los 15 minutos de publicado.",
  MOTIVO_REQUERIDO: "Indique el motivo para ocultar el contenido.",
  ANIO_CERRADO: "El año escolar está cerrado. El muro y el chat son de solo lectura.",
  SIN_ACCESO: "No participa en esta aula virtual.",
} as const;

export const TIPO_MODERACION_CONFIG: Record<
  TipoModeracion,
  { label: string; tone: "brand" | "neutral" | "warning"; singular: string }
> = {
  publicacion: { label: "Publicación", tone: "brand", singular: "la publicación" },
  comentario: { label: "Comentario", tone: "neutral", singular: "el comentario" },
  chat: { label: "Chat", tone: "warning", singular: "el mensaje del chat" },
};

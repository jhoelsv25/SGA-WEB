import { formatDate, parseFechaApi } from "@/lib/formatters/date";
import { LIMITE_ADJUNTO_BYTES, LIMITE_EDICION_MS } from "../consts";

/**
 * Valida si una publicación o comentario se encuentra dentro del plazo de 15 minutos para ser editado.
 */
export function sePuedeEditar(creadoEn: string): boolean {
  const diff = Date.now() - (parseFechaApi(creadoEn)?.getTime() ?? NaN);
  return diff <= LIMITE_EDICION_MS;
}

/**
 * Valida que el archivo no supere el tamaño máximo permitido de 10 MB.
 */
export function esTamanoValido(file: File): boolean {
  return file.size <= LIMITE_ADJUNTO_BYTES;
}

const EXTENSIONES_INTERACCION_PERMITIDAS = [
  ".pdf",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".ppt",
  ".pptx",
  ".txt",
  ".csv",
  ".mp4",
  ".webm",
  ".mp3",
  ".wav",
  ".m4a",
];

/**
 * Valida que el archivo adjunto en el muro o chat tenga un formato permitido.
 */
export function esFormatoAdjuntoValido(file: File): boolean {
  const nombre = file.name.toLowerCase();
  return EXTENSIONES_INTERACCION_PERMITIDAS.some((ext) => nombre.endsWith(ext));
}

/**
 * Formatea una fecha ISO en hora legible (HH:mm).
 */
export function formatearHora(iso: string): string {
  try {
    const d = parseFechaApi(iso);
    return d ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : iso;
  } catch {
    return iso;
  }
}

/**
 * Formatea una fecha ISO en formato completo "DD/MM/YYYY HH:mm".
 */
export function formatearFechaHora(iso: string | null): string {
  if (!iso) return "—";
  try {
    const d = parseFechaApi(iso);
    return `${formatDate(d)} ${formatearHora(iso)}`;
  } catch {
    return iso;
  }
}

/**
 * Convierte un identificador o número romano de bimestre (ej. "I", "II")
 * en una etiqueta descriptiva y legible como "I Bimestre", "II Bimestre".
 */
export function formatearBimestre(nombre: string | null | undefined): string {
  if (!nombre) return "";
  const trim = nombre.trim();
  if (/bimestre/i.test(trim)) return trim;
  return `${trim} Bimestre`;
}

/** El servidor guarda el archivo con un nombre interno: se muestra su tipo, no ese nombre. */
export function nombreDeAdjunto(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  const extension = url.split(".").pop() ?? "";
  return extension && extension.length <= 5
    ? `Archivo adjunto (${extension.toUpperCase()})`
    : "Archivo adjunto";
}

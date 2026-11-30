/**
 * Módulo de sincronización de fecha y hora del servidor para SGA-WEB.
 * Mantiene la hora sincronizada con la zona horaria oficial del colegio (America/Lima).
 */

export const ZONA_HORARIA_LIMA = "America/Lima";

// Offset en milisegundos entre el reloj del servidor y Date.now() del cliente
let offsetServidorMs = 0;
let sincronizadoConServidor = false;
const oyentes = new Set<() => void>();

/**
 * Registra un nuevo offset con respecto al reloj del servidor.
 * Se invoca automáticamente cuando llega una respuesta con cabecera Date o desde /api/tiempo.
 */
export function registrarOffsetServidor(offsetMs: number): void {
  // Evitar saltos erráticos si el offset es prácticamente el mismo (diferencia menor a 500ms)
  if (sincronizadoConServidor && Math.abs(offsetMs - offsetServidorMs) < 500) {
    return;
  }
  offsetServidorMs = offsetMs;
  sincronizadoConServidor = true;
  oyentes.forEach((fn) => fn());
}

export function obtenerOffsetServidorMs(): number {
  return offsetServidorMs;
}

export function estaSincronizadoConServidor(): boolean {
  return sincronizadoConServidor;
}

/**
 * Retorna un objeto Date ajustado a la hora real del servidor.
 */
export function obtenerFechaServidor(): Date {
  return new Date(Date.now() + offsetServidorMs);
}

export function suscribirTiempoServidor(callback: () => void): () => void {
  oyentes.add(callback);
  return () => {
    oyentes.delete(callback);
  };
}

import { apiClient, handleApiError } from "@/lib/api-client";
import type {
  DetalleImportacion,
  ImportacionResumen,
  PersonaBuscada,
  VincularPayload,
} from "../types";

const RUTA = "/importacion-asistencia";

async function llamar<T>(accion: () => Promise<{ data: T }>, mensaje: string): Promise<T> {
  try {
    return (await accion()).data;
  } catch (error) {
    handleApiError(error, mensaje);
  }
}

export const listarImportaciones = () =>
  llamar(
    () => apiClient.get<ImportacionResumen[]>(RUTA),
    "No se pudieron cargar las importaciones.",
  );

export const getDetalleImportacion = (id: string) =>
  llamar(() => apiClient.get<DetalleImportacion>(`${RUTA}/${id}`), "No se pudo cargar el mes.");

export const getCierreDisponible = () =>
  llamar(() => apiClient.get<{ habilitada: boolean }>(`${RUTA}/cierre-disponible`), "");

export const buscarPersonasImportacion = (q: string) =>
  llamar(
    () => apiClient.get<PersonaBuscada[]>(`${RUTA}/personas`, { params: { q } }),
    "No se pudo buscar personas.",
  );

export function subirExcel(mes: string, archivo: File) {
  const formulario = new FormData();
  formulario.append("mes", mes);
  formulario.append("archivo", archivo);
  return llamar(
    () => apiClient.post<DetalleImportacion>(RUTA, formulario),
    "No se pudo leer el Excel.",
  );
}

export const vincularCodigo = (id: string, payload: VincularPayload) =>
  llamar(
    () => apiClient.patch<DetalleImportacion>(`${RUTA}/${id}/vinculo`, payload),
    "No se pudo vincular el código.",
  );

export const corregirMarcas = (
  id: string,
  payload: { codigo: string; fecha: string; marcas: string[] },
) =>
  llamar(
    () => apiClient.patch<DetalleImportacion>(`${RUTA}/${id}/marcas`, payload),
    "No se pudieron corregir las marcas.",
  );

export const ignorarSinVincular = (id: string) =>
  llamar(
    () => apiClient.post<DetalleImportacion>(`${RUTA}/${id}/ignorar-sin-vincular`),
    "No se pudieron ignorar los códigos.",
  );

export const confirmarImportacion = (id: string, reemplazar: boolean) =>
  llamar(
    () =>
      apiClient.post<{ mensaje: string; marcaciones: number }>(`${RUTA}/${id}/confirmar`, {
        reemplazar,
      }),
    "No se pudo confirmar la importación.",
  );

export const cerrarMes = (id: string) =>
  llamar(
    () => apiClient.post<{ mensaje: string }>(`${RUTA}/${id}/cerrar`),
    "No se pudo cerrar el mes.",
  );

export const descartarBorrador = (id: string) =>
  llamar(() => apiClient.delete<void>(`${RUTA}/${id}`), "No se pudo descartar la importación.");

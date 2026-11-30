import { apiClient, handleApiError } from "@/lib/api-client";
import type {
  AccesosPersona,
  ClaveMarcado,
  EstadoSolicitudAcceso,
  GeneracionClaves,
  PersonaEncontrada,
  SolicitudAcceso,
  TipoSolicitudAcceso,
} from "../types";

export async function buscarPersonas(q: string): Promise<PersonaEncontrada[]> {
  try {
    const { data } = await apiClient.get<PersonaEncontrada[]>("/accesos/personas", {
      params: { q },
    });
    return data;
  } catch (error) {
    handleApiError(error, "Error al buscar personas.");
  }
}

export async function getAccesos(personaId: string): Promise<AccesosPersona> {
  try {
    const { data } = await apiClient.get<AccesosPersona>(`/accesos/personas/${personaId}`);
    return data;
  } catch (error) {
    handleApiError(error, "Error al consultar los accesos de la persona.");
  }
}

export async function desbloquearPin(personaId: string): Promise<{ mensaje: string }> {
  try {
    const { data } = await apiClient.post<{ mensaje: string }>(
      `/credenciales/personas/${personaId}/pin/desbloquear`,
    );
    return data;
  } catch (error) {
    handleApiError(error, "Error al levantar el bloqueo del PIN.");
  }
}

export async function generarClaves(): Promise<GeneracionClaves> {
  try {
    const { data } = await apiClient.post<GeneracionClaves>("/credenciales/claves-marcado/generar");
    return data;
  } catch (error) {
    handleApiError(error, "Error al generar los códigos del personal.");
  }
}

export async function asignarClave(
  personaId: string,
  clave: Partial<ClaveMarcado>,
): Promise<ClaveMarcado> {
  try {
    const { data } = await apiClient.put<ClaveMarcado>(
      `/credenciales/personas/${personaId}/clave-marcado`,
      clave,
    );
    return data;
  } catch (error) {
    handleApiError(error, "Error al cambiar el código de marcado.");
  }
}

export async function getSolicitudesAcceso(params?: {
  estado?: EstadoSolicitudAcceso;
  tipo?: TipoSolicitudAcceso;
}): Promise<SolicitudAcceso[]> {
  try {
    const { data } = await apiClient.get<SolicitudAcceso[]>("/solicitudes-acceso", { params });
    return data;
  } catch (error) {
    handleApiError(error, "Error al cargar las solicitudes de acceso.");
  }
}

export async function resolverSolicitudAcceso(
  id: string,
  payload: { estado: "atendida" | "rechazada"; observacion?: string },
): Promise<{ mensaje: string; solicitud: SolicitudAcceso }> {
  try {
    const { data } = await apiClient.patch<{ mensaje: string; solicitud: SolicitudAcceso }>(
      `/solicitudes-acceso/${id}/resolver`,
      payload,
    );
    return data;
  } catch (error) {
    handleApiError(error, "Error al resolver la solicitud de acceso.");
  }
}

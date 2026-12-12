import { apiClient } from "@/lib/api-client";
import type { CalendarioConsulta, EventoCalendario, GuardarEventoPayload } from "../types";

export async function getCalendario(mes?: number, anio?: number): Promise<CalendarioConsulta> {
  const response = await apiClient.get<CalendarioConsulta>("/calendario", {
    params: {
      ...(mes ? { mes } : {}),
      ...(anio ? { anio } : {}),
    },
  });
  return response.data;
}

export async function createEvento(payload: GuardarEventoPayload): Promise<EventoCalendario> {
  const response = await apiClient.post<EventoCalendario>("/calendario", payload);
  return response.data;
}

export async function updateEvento(
  id: string,
  payload: Partial<GuardarEventoPayload>,
): Promise<EventoCalendario> {
  const response = await apiClient.patch<EventoCalendario>(`/calendario/${id}`, payload);
  return response.data;
}

export async function deleteEvento(id: string): Promise<void> {
  await apiClient.delete(`/calendario/${id}`);
}

/** Feriado nacional del catálogo (D. Leg. 713 y leyes que lo modifican). No se borra: se da de baja. */
export interface FeriadoNacional {
  id: string;
  fecha: string;
  nombre: string;
  norma: string | null;
  vigente: boolean;
  motivoBaja: string | null;
  dadoDeBajaEn: string | null;
}

export async function getFeriados(anio: number): Promise<FeriadoNacional[]> {
  const response = await apiClient.get<FeriadoNacional[]>("/feriados", { params: { anio } });
  return response.data;
}

export async function darDeBajaFeriado(id: string, motivo: string): Promise<FeriadoNacional> {
  const response = await apiClient.patch<FeriadoNacional>(`/feriados/${id}/baja`, { motivo });
  return response.data;
}

export async function reactivarFeriado(id: string): Promise<FeriadoNacional> {
  const response = await apiClient.patch<FeriadoNacional>(`/feriados/${id}/reactivar`);
  return response.data;
}

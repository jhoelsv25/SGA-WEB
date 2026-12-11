import { apiClient } from "@/lib/api-client";
import type { CrearObservacionHorarioPayload, ObservacionHorario } from "../types";

export async function getObservacionesHorario(seccionId: string): Promise<ObservacionHorario[]> {
  const { data } = await apiClient.get<ObservacionHorario[]>(
    `/horarios/seccion/${seccionId}/observaciones`,
  );
  return data;
}

export async function crearObservacionHorario(
  seccionId: string,
  payload: CrearObservacionHorarioPayload,
): Promise<ObservacionHorario> {
  const { data } = await apiClient.post<ObservacionHorario>(
    `/horarios/seccion/${seccionId}/observaciones`,
    payload,
  );
  return data;
}

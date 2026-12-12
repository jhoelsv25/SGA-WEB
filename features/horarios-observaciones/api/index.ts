import { apiClient } from "@/lib/api-client";
import type {
  CrearObservacionHorarioPayload,
  ObservacionesHorarioQueryParams,
  ObservacionHorario,
  PaginatedObservacionesHorarioResponse,
} from "../types";

function limpiarParams(params?: ObservacionesHorarioQueryParams) {
  if (!params) return undefined;
  const out: Record<string, string | number> = {};
  if (params.page) out.page = params.page;
  if (params.limit) out.limit = params.limit;
  if (params.tipo) out.tipo = params.tipo;
  if (params.curso) out.curso = params.curso;
  if (params.seccionId) out.seccionId = params.seccionId;
  if (params.horarioId) out.horarioId = params.horarioId;
  if (params.mes) out.mes = params.mes;
  if (params.search?.trim()) out.search = params.search.trim();
  return out;
}

export async function getObservacionesHorario(
  seccionId: string,
  params?: ObservacionesHorarioQueryParams,
): Promise<PaginatedObservacionesHorarioResponse> {
  const { data } = await apiClient.get<PaginatedObservacionesHorarioResponse>(
    `/horarios/seccion/${seccionId}/observaciones`,
    { params: limpiarParams(params) },
  );
  return data;
}

export async function getObservacionesHorarioDocente(
  docenteId: string,
  params?: ObservacionesHorarioQueryParams,
): Promise<PaginatedObservacionesHorarioResponse> {
  const { data } = await apiClient.get<PaginatedObservacionesHorarioResponse>(
    `/horarios/docente/${docenteId}/observaciones`,
    { params: limpiarParams(params) },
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

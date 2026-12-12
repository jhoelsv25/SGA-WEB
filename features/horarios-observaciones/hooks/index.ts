"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiClientError } from "@/lib/api-client";
import { toast } from "@/lib/toast";
import {
  crearObservacionHorario,
  getObservacionesHorario,
  getObservacionesHorarioDocente,
} from "../api";
import type { CrearObservacionHorarioPayload, ObservacionesHorarioQueryParams } from "../types";

export const horariosObservacionesKeys = {
  all: ["horarios-observaciones"] as const,
  porSeccion: (seccionId?: string | null, params?: ObservacionesHorarioQueryParams) =>
    [...horariosObservacionesKeys.all, "seccion", seccionId ?? "", params ?? {}] as const,
  porSeccionBase: (seccionId?: string | null) =>
    [...horariosObservacionesKeys.all, "seccion", seccionId ?? ""] as const,
  porDocente: (docenteId?: string | null, params?: ObservacionesHorarioQueryParams) =>
    [...horariosObservacionesKeys.all, "docente", docenteId ?? "", params ?? {}] as const,
};

function extraerMensajeError(error: unknown, fallback: string): string {
  if (error instanceof ApiClientError && error.message) {
    return error.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export function useObservacionesHorarioQuery(
  seccionId: string | null,
  params?: ObservacionesHorarioQueryParams,
) {
  return useQuery({
    queryKey: horariosObservacionesKeys.porSeccion(seccionId, params),
    queryFn: () => getObservacionesHorario(seccionId!, params),
    enabled: Boolean(seccionId),
    placeholderData: keepPreviousData,
  });
}

export function useObservacionesHorarioDocenteQuery(
  docenteId: string | null,
  params?: ObservacionesHorarioQueryParams,
  enabled = true,
) {
  return useQuery({
    queryKey: horariosObservacionesKeys.porDocente(docenteId, params),
    queryFn: () => getObservacionesHorarioDocente(docenteId!, params),
    enabled: Boolean(docenteId) && enabled,
    placeholderData: keepPreviousData,
  });
}

export function useCrearObservacionHorarioMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      seccionId,
      payload,
    }: {
      seccionId: string;
      payload: CrearObservacionHorarioPayload;
    }) => crearObservacionHorario(seccionId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: horariosObservacionesKeys.all,
      });
      toast.success("Observación registrada en el histórico.");
    },
    onError: (error: unknown) => {
      toast.error(extraerMensajeError(error, "No se pudo registrar la observación."));
    },
  });
}

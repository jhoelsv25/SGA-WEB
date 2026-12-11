"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiClientError } from "@/lib/api-client";
import { toast } from "@/lib/toast";
import { crearObservacionHorario, getObservacionesHorario } from "../api";
import type { CrearObservacionHorarioPayload } from "../types";

export const horariosObservacionesKeys = {
  all: ["horarios-observaciones"] as const,
  porSeccion: (seccionId?: string | null) =>
    [...horariosObservacionesKeys.all, seccionId ?? ""] as const,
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

export function useObservacionesHorarioQuery(seccionId: string | null) {
  return useQuery({
    queryKey: horariosObservacionesKeys.porSeccion(seccionId),
    queryFn: () => getObservacionesHorario(seccionId!),
    enabled: Boolean(seccionId),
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
    onSuccess: (_res, { seccionId }) => {
      queryClient.invalidateQueries({
        queryKey: horariosObservacionesKeys.porSeccion(seccionId),
      });
      toast.success("Observación registrada en el histórico.");
    },
    onError: (error: unknown) => {
      toast.error(extraerMensajeError(error, "No se pudo registrar la observación."));
    },
  });
}

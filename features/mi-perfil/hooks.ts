"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiClientError } from "@/lib/api-client";
import { toast } from "@/lib/toast";
import { actualizarMiPerfil, getMiPerfil } from "./api";

const CLAVE = ["mi-perfil"] as const;

export const useMiPerfil = (activo: boolean) =>
  useQuery({ queryKey: CLAVE, queryFn: getMiPerfil, enabled: activo, staleTime: 30_000 });

export function useActualizarMiPerfil() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: actualizarMiPerfil,
    onSuccess: (respuesta) => {
      queryClient.setQueryData(CLAVE, respuesta.perfil);
      toast.success(respuesta.mensaje);
    },
    onError: (error: ApiClientError) => toast.error(error.message),
  });
}

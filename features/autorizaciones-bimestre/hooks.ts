import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { autorizacionesBimestreApi, type AutorizarInput } from "./api";

const CLAVE = ["autorizaciones-bimestre"] as const;

export function useAutorizacionesBimestre() {
  return useQuery({ queryKey: CLAVE, queryFn: autorizacionesBimestreApi.consultar });
}

function useAlCambiar(alTerminar: () => void) {
  const queryClient = useQueryClient();
  return {
    onSuccess: ({ mensaje }: { mensaje: string }) => {
      queryClient.invalidateQueries({ queryKey: CLAVE });
      toast.success(mensaje);
      alTerminar();
    },
    onError: (error: Error) => toast.error(error.message),
  };
}

export function useAutorizarBimestre(alTerminar: () => void) {
  return useMutation({
    mutationFn: (input: AutorizarInput) => autorizacionesBimestreApi.autorizar(input),
    ...useAlCambiar(alTerminar),
  });
}

export function useRevocarAutorizacion(alTerminar: () => void) {
  return useMutation({
    mutationFn: (id: string) => autorizacionesBimestreApi.revocar(id),
    ...useAlCambiar(alTerminar),
  });
}

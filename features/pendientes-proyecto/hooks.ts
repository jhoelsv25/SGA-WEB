import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { pendientesProyectoApi } from "./api";
import type { PendienteInput } from "./types";

const CLAVE = ["pendientes-proyecto"] as const;

export function usePendientesQuery() {
  return useQuery({ queryKey: CLAVE, queryFn: pendientesProyectoApi.listar });
}

export function useGuardarPendienteMutation(alGuardar: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ input, id }: { input: PendienteInput; id?: string }) =>
      pendientesProyectoApi.guardar(input, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CLAVE });
      toast.success("Pendiente guardado.");
      alGuardar();
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

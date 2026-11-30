import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  asignarClave,
  buscarPersonas,
  desbloquearPin,
  generarClaves,
  getAccesos,
  getSolicitudesAcceso,
  resolverSolicitudAcceso,
} from "../api";
import type { ClaveMarcado, EstadoSolicitudAcceso, TipoSolicitudAcceso } from "../types";

export const accesosKeys = ["accesos"] as const;

export function useBuscarPersonas(q: string) {
  return useQuery({
    queryKey: [...accesosKeys, "buscar", q],
    queryFn: () => buscarPersonas(q),
    enabled: q.length >= 3,
  });
}

export function useAccesos(personaId: string | null) {
  return useQuery({
    queryKey: [...accesosKeys, "persona", personaId],
    queryFn: () => getAccesos(personaId as string),
    enabled: Boolean(personaId),
  });
}

export function useDesbloquearPin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: desbloquearPin,
    onSuccess: (r) => {
      toast.success(r.mensaje);
      void queryClient.invalidateQueries({ queryKey: accesosKeys });
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

// Las claves no se guardan en caché: la verificación se muestra una sola vez.
export function useGenerarClaves() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: generarClaves,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: accesosKeys }),
    onError: (e: Error) => toast.error(e.message),
    gcTime: 0,
  });
}

export function useAsignarClave(personaId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (clave: Partial<ClaveMarcado>) => asignarClave(personaId, clave),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: accesosKeys }),
    onError: (e: Error) => toast.error(e.message),
    gcTime: 0,
  });
}

export function useSolicitudesAcceso(params?: {
  estado?: EstadoSolicitudAcceso;
  tipo?: TipoSolicitudAcceso;
}) {
  return useQuery({
    queryKey: [...accesosKeys, "solicitudes", params ?? {}],
    queryFn: () => getSolicitudesAcceso(params),
  });
}

export function useResolverSolicitudAcceso() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      estado,
      observacion,
    }: {
      id: string;
      estado: "atendida" | "rechazada";
      observacion?: string;
    }) => resolverSolicitudAcceso(id, { estado, observacion }),
    onSuccess: (r) => {
      toast.success(r.mensaje);
      void queryClient.invalidateQueries({ queryKey: [...accesosKeys, "solicitudes"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

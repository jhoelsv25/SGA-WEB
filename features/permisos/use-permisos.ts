"use client";

import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/features/auth";
import { apiClient, handleApiError } from "@/lib/api-client";

async function misPermisos(): Promise<string[]> {
  try {
    const { data } = await apiClient.get<{ permisos: string[] }>("/permisos/mios");
    return data.permisos;
  } catch (error) {
    handleApiError(error, "No se pudieron cargar los permisos.");
  }
}

/**
 * ¿El rol activo tiene el permiso? Sale de las variables del sistema; la API aplica la misma regla,
 * aquí solo sirve para mostrar u ocultar botones.
 */
export function usePermisos(): (codigo: string) => boolean {
  const { data: sesion } = useSession();
  const rol = sesion?.user.activeRoleName;
  const { data } = useQuery({
    queryKey: ["permisos", "mios", rol],
    queryFn: misPermisos,
    enabled: Boolean(rol),
    staleTime: 30_000,
  });
  return (codigo) => data?.includes(codigo) ?? false;
}

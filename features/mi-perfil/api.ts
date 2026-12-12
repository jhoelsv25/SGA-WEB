import { apiClient, handleApiError } from "@/lib/api-client";
import type { CambiosPerfil, MiPerfil, RespuestaActualizarPerfil } from "./types";

export async function getMiPerfil(): Promise<MiPerfil> {
  try {
    return (await apiClient.get<MiPerfil>("/mi-perfil")).data;
  } catch (error) {
    handleApiError(error, "No se pudo cargar su perfil.");
  }
}

export async function actualizarMiPerfil(
  cambios: CambiosPerfil,
): Promise<RespuestaActualizarPerfil> {
  try {
    return (await apiClient.patch<RespuestaActualizarPerfil>("/mi-perfil", cambios)).data;
  } catch (error) {
    handleApiError(error, "No se pudo actualizar su perfil.");
  }
}

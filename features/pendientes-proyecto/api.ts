import { apiClient, handleApiError } from "@/lib/api-client";
import type { PendienteInput, PendienteProyecto } from "./types";

const RUTA = "/pendientes-proyecto";

export const pendientesProyectoApi = {
  async listar(): Promise<PendienteProyecto[]> {
    try {
      const { data } = await apiClient.get<PendienteProyecto[]>(RUTA);
      return data;
    } catch (error) {
      handleApiError(error, "Error al cargar los pendientes.");
    }
  },

  async guardar(input: PendienteInput, id?: string): Promise<PendienteProyecto> {
    try {
      const { data } = id
        ? await apiClient.patch<PendienteProyecto>(`${RUTA}/${id}`, input)
        : await apiClient.post<PendienteProyecto>(RUTA, input);
      return data;
    } catch (error) {
      handleApiError(error, "Error al guardar el pendiente.");
    }
  },
};

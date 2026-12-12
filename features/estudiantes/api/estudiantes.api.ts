import { apiClient, handleApiError } from "@/lib/api-client";
import type { DarBajaFichaActualInput } from "../../personas/types/personas.types";
import type {
  EstudianteDetalleResponse,
  VistaDetalleEstudiante,
} from "../types/estudiante-detalle.types";
import type {
  CreateEstudianteInput,
  CreateEstudianteResponse,
  Estudiante,
  EstudianteQueryParams,
  PaginatedEstudiantesResponse,
  ResumenEstudiantesResponse,
  UpdateEstudianteInput,
} from "../types/estudiantes.types";

export const estudiantesApi = {
  async getEstudiantes(params: EstudianteQueryParams = {}): Promise<PaginatedEstudiantesResponse> {
    try {
      const { data } = await apiClient.get<PaginatedEstudiantesResponse>("/estudiantes", {
        params,
      });
      return data;
    } catch (error) {
      handleApiError(error, "Error al cargar la lista de estudiantes.");
    }
  },

  async getResumenEstudiantes(
    params: Pick<EstudianteQueryParams, "search"> = {},
  ): Promise<ResumenEstudiantesResponse> {
    try {
      const { data } = await apiClient.get<ResumenEstudiantesResponse>("/estudiantes/resumen", {
        params,
      });
      return data;
    } catch (error) {
      handleApiError(error, "Error al cargar el resumen del padrón de estudiantes.");
    }
  },

  async getEstudianteById(id: string): Promise<Estudiante> {
    try {
      const { data } = await apiClient.get<Estudiante>(`/estudiantes/${id}`);
      return data;
    } catch (error) {
      handleApiError(error, "Error al cargar los datos del estudiante.");
    }
  },

  async getEstudianteDetalle(
    id: string,
    vista: VistaDetalleEstudiante = "resumen",
  ): Promise<EstudianteDetalleResponse> {
    try {
      const { data } = await apiClient.get<EstudianteDetalleResponse>(
        `/estudiantes/${id}/detalle`,
        { params: { vista } },
      );
      return data;
    } catch (error) {
      handleApiError(error, "Error al cargar el expediente del estudiante.");
    }
  },

  async createEstudiante(input: CreateEstudianteInput): Promise<CreateEstudianteResponse> {
    try {
      const { data } = await apiClient.post<CreateEstudianteResponse>("/estudiantes", input);
      return data;
    } catch (error) {
      handleApiError(error, "Error al registrar el estudiante.");
    }
  },

  async updateEstudiante(id: string, input: UpdateEstudianteInput): Promise<Estudiante> {
    try {
      const { data } = await apiClient.patch<Estudiante>(`/estudiantes/${id}`, input);
      return data;
    } catch (error) {
      handleApiError(error, "Error al actualizar la ficha del estudiante.");
    }
  },

  async deleteEstudiante(id: string): Promise<{ message: string }> {
    try {
      const { data } = await apiClient.delete<{ message: string }>(`/estudiantes/${id}`);
      return data;
    } catch (error) {
      handleApiError(error, "Error al eliminar la ficha del estudiante.");
    }
  },

  async darDeBajaEstudiante(
    id: string,
    input: DarBajaFichaActualInput,
  ): Promise<{ estudiante: Estudiante; message: string }> {
    try {
      const { data } = await apiClient.post<{ estudiante: Estudiante; message: string }>(
        `/estudiantes/${id}/baja`,
        input,
      );
      return data;
    } catch (error) {
      handleApiError(error, "Error al dar de baja la ficha del estudiante.");
    }
  },

  async reactivarEstudiante(id: string): Promise<{ estudiante: Estudiante; message: string }> {
    try {
      const { data } = await apiClient.post<{ estudiante: Estudiante; message: string }>(
        `/estudiantes/${id}/reactivar`,
      );
      return data;
    } catch (error) {
      handleApiError(error, "Error al reactivar al estudiante.");
    }
  },
};

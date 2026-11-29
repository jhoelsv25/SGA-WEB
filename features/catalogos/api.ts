import { apiClient, handleApiError } from "@/lib/api-client";
import type {
  ClaveCatalogo,
  TablaSistema,
  ValorCatalogo,
  ValorGuardado,
  ValorInput,
} from "./types";

export const catalogosApi = {
  async valores(clave: ClaveCatalogo): Promise<ValorCatalogo[]> {
    try {
      const { data } = await apiClient.get<ValorCatalogo[]>(`/catalogos/${clave}`);
      return data;
    } catch (error) {
      handleApiError(error, "Error al cargar las opciones.");
    }
  },

  async tabla(slug: string): Promise<TablaSistema> {
    try {
      const { data } = await apiClient.get<TablaSistema>(`/tablas-sistema/${slug}`);
      return data;
    } catch (error) {
      handleApiError(error, "Error al cargar la tabla.");
    }
  },

  async guardar(slug: string, input: ValorInput, id?: string): Promise<ValorGuardado> {
    const ruta = `/tablas-sistema/${slug}/valores`;
    try {
      const { data } = id
        ? await apiClient.patch<ValorGuardado>(`${ruta}/${id}`, input)
        : await apiClient.post<ValorGuardado>(ruta, input);
      return data;
    } catch (error) {
      handleApiError(error, "Error al guardar el valor.");
    }
  },
};

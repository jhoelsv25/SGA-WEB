import { apiClient, handleApiError } from "@/lib/api-client";

const RUTA = "/autorizaciones-bimestre";

export interface AutorizacionBimestre {
  id: string;
  periodoId: string;
  anio: number;
  bimestre: string;
  motivo: string;
  vigenteHasta: string;
  otorgadaPor: string;
  otorgadaEn: string;
  revocadaEn: string | null;
  vigente: boolean;
}

export interface BimestreCerrado {
  periodoId: string;
  anio: number;
  nombre: string;
  fechaInicio: string;
  fechaFin: string;
  autorizacion: AutorizacionBimestre | null;
}

export interface ConsultaAutorizaciones {
  bimestres: BimestreCerrado[];
  historial: AutorizacionBimestre[];
}

export interface AutorizarInput {
  periodoId: string;
  motivo: string;
  vigenteHasta: string;
}

export const autorizacionesBimestreApi = {
  async consultar(): Promise<ConsultaAutorizaciones> {
    try {
      const { data } = await apiClient.get<ConsultaAutorizaciones>(RUTA);
      return data;
    } catch (error) {
      handleApiError(error, "Error al cargar los bimestres cerrados.");
    }
  },

  async autorizar(input: AutorizarInput): Promise<{ mensaje: string }> {
    try {
      const { data } = await apiClient.post<{ mensaje: string }>(RUTA, input);
      return data;
    } catch (error) {
      handleApiError(error, "Error al autorizar el bimestre.");
    }
  },

  async revocar(id: string): Promise<{ mensaje: string }> {
    try {
      const { data } = await apiClient.patch<{ mensaje: string }>(`${RUTA}/${id}/revocar`);
      return data;
    } catch (error) {
      handleApiError(error, "Error al retirar la autorización.");
    }
  },
};

import { apiClient } from "@/lib/api-client";
import { firmarPeticionKiosko, obtenerLlavePublicaKiosko } from "@/lib/llave-kiosko";
import type {
  AutorizarEquipoResponse,
  CreateEquipoPayload,
  Equipo,
  EstadoSolicitudKiosko,
  SolicitudKiosko,
  UpdateEquipoPayload,
  ValidarEquipoResponse,
} from "../types";

export interface GetEquiposFilters {
  tipo?: string;
  proposito?: string;
}

export async function getEquipos(filters?: GetEquiposFilters): Promise<Equipo[]> {
  const response = await apiClient.get<Equipo[]>("/equipos", {
    params: filters,
  });
  return response.data;
}

export async function getEquipoById(id: string): Promise<Equipo> {
  const response = await apiClient.get<Equipo>(`/equipos/${id}`);
  return response.data;
}

export async function createEquipo(payload: CreateEquipoPayload): Promise<Equipo> {
  // La API no recibe `activo` al crear: los equipos nacen activos
  const { activo, ...datos } = payload;
  const body = {
    ...datos,
    usuariosPermitidos: Array.isArray(datos.usuariosPermitidos)
      ? datos.usuariosPermitidos.join(",")
      : datos.usuariosPermitidos,
  };
  const response = await apiClient.post<Equipo>("/equipos", body);
  return activo === false ? cambiarEquipoActivo(response.data.id, false) : response.data;
}

export async function updateEquipo(id: string, payload: UpdateEquipoPayload): Promise<Equipo> {
  // La API solo admite estos campos al editar; el tipo y el propósito no cambian
  const { nombre, ubicacion, usuariosPermitidos, numeroSerie } = payload;
  const response = await apiClient.put<Equipo>(`/equipos/${id}`, {
    nombre,
    ubicacion,
    numeroSerie,
    usuariosPermitidos: Array.isArray(usuariosPermitidos)
      ? usuariosPermitidos.join(",")
      : usuariosPermitidos,
  });
  return response.data;
}

export async function cambiarEquipoActivo(id: string, activo: boolean): Promise<Equipo> {
  const response = await apiClient.patch<Equipo>(`/equipos/${id}/toggle-activo`, { activo });
  return response.data;
}

export async function autorizarEquipo(id: string): Promise<AutorizarEquipoResponse> {
  const response = await apiClient.post<AutorizarEquipoResponse>(`/equipos/${id}/autorizar`, {
    llavePublica: await obtenerLlavePublicaKiosko(),
  });
  return response.data;
}

export async function validarKiosko(): Promise<ValidarEquipoResponse> {
  const ruta = "/equipos/validar-kiosko";
  const response = await apiClient.get<ValidarEquipoResponse>(
    ruta,
    await firmarPeticionKiosko("GET", ruta),
  );
  return response.data;
}

export async function registrarSolicitudKiosko(): Promise<EstadoSolicitudKiosko> {
  const response = await apiClient.post<EstadoSolicitudKiosko>("/solicitudes-kiosko", {
    llavePublica: await obtenerLlavePublicaKiosko(),
  });
  return response.data;
}

export async function getSolicitudesKiosko(): Promise<SolicitudKiosko[]> {
  const response = await apiClient.get<SolicitudKiosko[]>("/solicitudes-kiosko");
  return response.data;
}

export async function aprobarSolicitudKiosko(
  id: string,
  equipoId: string,
  nombre?: string,
): Promise<void> {
  await apiClient.post(`/solicitudes-kiosko/${id}/aprobar`, { equipoId, nombre });
}

export async function renombrarSolicitudKiosko(id: string, nombre: string): Promise<void> {
  await apiClient.patch(`/solicitudes-kiosko/${id}/nombre`, { nombre });
}

export async function revocarSolicitudKiosko(id: string): Promise<void> {
  await apiClient.post(`/solicitudes-kiosko/${id}/revocar`);
}

export async function rechazarSolicitudKiosko(id: string): Promise<void> {
  await apiClient.post(`/solicitudes-kiosko/${id}/rechazar`);
}

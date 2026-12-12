import { API_BASE_URL, apiClient, handleApiError } from "@/lib/api-client";

export interface AvisoPortalPublico {
  id: string;
  etiqueta: string;
  titulo: string;
  mensaje: string;
  subtitulo: string | null;
  puntos: string[];
  nota: string | null;
  mostrarContacto: boolean;
  imagen: string | null;
  accionTexto: string | null;
  accionUrl: string | null;
}

export interface DatosAvisoPortal extends Omit<AvisoPortalPublico, "id"> {
  desde: string;
  hasta: string | null;
  activo: boolean;
}

export type AvisoPortalEditable = DatosAvisoPortal & { id: string };

const ruta = "/institucion/avisos-portal";

export async function obtenerAvisoVigente(signal: AbortSignal): Promise<AvisoPortalPublico | null> {
  const respuesta = await fetch(`${API_BASE_URL.replace(/\/$/, "")}${ruta}/vigente`, {
    cache: "no-store",
    signal,
  });
  if (!respuesta.ok) throw new Error("No se pudo consultar el aviso del portal.");
  const datos = (await respuesta.json()) as { aviso: AvisoPortalPublico | null };
  return datos.aviso;
}

export async function listarAvisosPortal(): Promise<AvisoPortalEditable[]> {
  try {
    const { data } = await apiClient.get<AvisoPortalEditable[]>(ruta);
    return data;
  } catch (error) {
    handleApiError(error, "No se pudieron cargar los avisos.");
  }
}

export async function guardarAvisoPortal(datos: DatosAvisoPortal, id?: string) {
  try {
    const respuesta = id
      ? await apiClient.put<AvisoPortalEditable>(`${ruta}/${id}`, datos)
      : await apiClient.post<AvisoPortalEditable>(ruta, datos);
    return respuesta.data;
  } catch (error) {
    handleApiError(error, "No se pudo guardar el aviso.");
  }
}

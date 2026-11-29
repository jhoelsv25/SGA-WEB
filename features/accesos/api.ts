import { apiClient, handleApiError } from "@/lib/api-client";

export interface PersonaEncontrada {
  personaId: string;
  documento: string;
  nombreCompleto: string;
  grupos: string[];
}

export interface ClaveMarcado {
  codigo: string;
  /** La API la entrega una sola vez, al asignarla. */
  verificacion: string;
}

export interface ClaveGenerada extends ClaveMarcado {
  personaId: string;
  documento: string;
  nombreCompleto: string;
}

export interface GeneracionClaves {
  generadas: ClaveGenerada[];
  /** Personal sin carné activo, que aún no recibe código. */
  sinCarne: number;
}

export interface AccesosPersona extends PersonaEncontrada {
  codigoBiometrico: string | null;
  /** RF-010 V9: solo el personal marca con código y verificación. */
  esPersonal: boolean;
  credencial: {
    codigo: string;
    tienePin: boolean;
    emitidaEn: string;
    /** Segundos que faltan para que se levante el bloqueo por PIN errado (0: sin bloqueo). */
    segundosBloqueo: number;
    codigoMarcado: string | null;
  } | null;
  cuenta: {
    id: string;
    nombreUsuario: string;
    estado: string;
    esAdministrador: boolean;
  } | null;
}

export async function buscarPersonas(q: string): Promise<PersonaEncontrada[]> {
  try {
    const { data } = await apiClient.get<PersonaEncontrada[]>("/accesos/personas", {
      params: { q },
    });
    return data;
  } catch (error) {
    handleApiError(error, "Error al buscar personas.");
  }
}

export async function getAccesos(personaId: string): Promise<AccesosPersona> {
  try {
    const { data } = await apiClient.get<AccesosPersona>(`/accesos/personas/${personaId}`);
    return data;
  } catch (error) {
    handleApiError(error, "Error al consultar los accesos de la persona.");
  }
}

export async function desbloquearPin(personaId: string): Promise<{ mensaje: string }> {
  try {
    const { data } = await apiClient.post<{ mensaje: string }>(
      `/credenciales/personas/${personaId}/pin/desbloquear`,
    );
    return data;
  } catch (error) {
    handleApiError(error, "Error al levantar el bloqueo del PIN.");
  }
}

export async function generarClaves(): Promise<GeneracionClaves> {
  try {
    const { data } = await apiClient.post<GeneracionClaves>("/credenciales/claves-marcado/generar");
    return data;
  } catch (error) {
    handleApiError(error, "Error al generar los códigos del personal.");
  }
}

export async function asignarClave(
  personaId: string,
  clave: Partial<ClaveMarcado>,
): Promise<ClaveMarcado> {
  try {
    const { data } = await apiClient.put<ClaveMarcado>(
      `/credenciales/personas/${personaId}/clave-marcado`,
      clave,
    );
    return data;
  } catch (error) {
    handleApiError(error, "Error al cambiar el código de marcado.");
  }
}

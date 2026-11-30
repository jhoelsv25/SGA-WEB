import { apiClient } from "@/lib/api-client";
import { firmarPeticionKiosko } from "@/lib/llave-kiosko";
import type { DatosRegistroMarcacion, IdentificacionClave, ResultadoMarcacion } from "../types";
import type { EstadoMarcacion } from "../types";

/**
 * Error tipado emitido cuando el servicio de marcación no puede atender la petición.
 */
export class MarcacionNoDisponibleError extends Error {
  readonly codigo = "MARCACION_NO_DISPONIBLE";

  constructor(message = "Sin conexión. Avise a secretaría para registrar su marcación.") {
    super(message);
    this.name = "MarcacionNoDisponibleError";
  }
}

interface MarcacionKioskoApi {
  registrada: boolean;
  requierePin?: boolean;
  mensaje: string;
  nombreCompleto: string;
  fotoUrl: string | null;
  tipo?: "entrada" | "salida";
  resultado?: "puntual" | "tardanza" | "salida_anticipada" | "fuera_de_turno";
  minutosTardanza?: number;
  hora?: string;
}

const ESTADO_POR_RESULTADO: Record<
  NonNullable<MarcacionKioskoApi["resultado"]>,
  EstadoMarcacion
> = {
  puntual: "a_tiempo",
  tardanza: "tardanza",
  salida_anticipada: "salida_anticipada",
  fuera_de_turno: "fuera_de_horario",
};

/** Muestra de quién es un código de marcado (solo en un kiosko autorizado). */
export async function identificarCodigo(codigo: string): Promise<IdentificacionClave> {
  const ruta = "/marcaciones/kiosko/identificar";
  const cuerpo = { codigo: codigo.trim() };
  const respuesta = await apiClient.post<IdentificacionClave>(
    ruta,
    cuerpo,
    await firmarPeticionKiosko("POST", ruta, cuerpo),
  );
  return respuesta.data;
}

/**
 * Contrato tipado del servicio de marcación para el terminal Kiosko.
 */
export interface ServicioMarcacion {
  /** Registra la marcación; el servidor decide si es entrada o salida con su propia hora. */
  registrarMarcacion(datos: DatosRegistroMarcacion): Promise<ResultadoMarcacion>;
}

export class ServicioMarcacionKiosko implements ServicioMarcacion {
  async registrarMarcacion(datos: DatosRegistroMarcacion): Promise<ResultadoMarcacion> {
    const ruta = "/marcaciones/kiosko";
    const cuerpo = { codigo: datos.codigo, ...(datos.pin ? { pin: datos.pin } : {}) };
    const respuesta = await apiClient.post<MarcacionKioskoApi>(
      ruta,
      cuerpo,
      await firmarPeticionKiosko("POST", ruta, cuerpo),
    );
    const api = respuesta.data;
    const estado: EstadoMarcacion = !api.registrada
      ? "ya_marco"
      : ESTADO_POR_RESULTADO[api.resultado ?? "puntual"];
    return {
      requierePin: api.requierePin,
      persona: {
        nombre: api.nombreCompleto,
        rol: "",
        fotoUrl: api.fotoUrl ?? undefined,
      },
      tipo: api.tipo ?? datos.tipo,
      estado,
      hora: api.hora ?? "",
      mensaje: api.mensaje,
    };
  }
}

export const servicioMarcacion: ServicioMarcacion = new ServicioMarcacionKiosko();

import { apiClient } from "@/lib/api-client";
import type { EquipoAcceso } from "@/features/equipos-acceso/types";
import type {
  AccionEquipoAgente,
  FiltrosMarcasRechazadas,
  MarcasRechazadasPagina,
  ReprocesarMarcasResultado,
  ResumenMarcasRechazadas,
  CodigoBiometricoApi,
  FiltrosUsuariosReloj,
  PersonasSinCodigoPagina,
  ResumenUsuariosReloj,
  UsuariosRelojPagina,
  HoraProgramada,
  ProgramacionBiometrico,
  SincronizacionReloj,
} from "../types";

export async function getCodigoBiometrico(personaId: string): Promise<CodigoBiometricoApi> {
  const { data } = await apiClient.get<CodigoBiometricoApi>(
    `/biometrico/personas/${personaId}/codigo`,
  );
  return data;
}

export async function asignarCodigoBiometrico(
  personaId: string,
  codigo: string,
): Promise<CodigoBiometricoApi> {
  const { data } = await apiClient.put<CodigoBiometricoApi>(
    `/biometrico/personas/${personaId}/codigo`,
    { codigo },
  );
  return data;
}

export async function quitarCodigoBiometrico(personaId: string): Promise<CodigoBiometricoApi> {
  const { data } = await apiClient.delete<CodigoBiometricoApi>(
    `/biometrico/personas/${personaId}/codigo`,
  );
  return data;
}

export async function getProgramacionBiometrico(): Promise<ProgramacionBiometrico> {
  const { data } = await apiClient.get<ProgramacionBiometrico>("/biometrico/programacion");
  return data;
}

export async function guardarProgramacionBiometrico(
  horarios: HoraProgramada[],
): Promise<ProgramacionBiometrico> {
  const { data } = await apiClient.put<ProgramacionBiometrico>("/biometrico/programacion", {
    horarios,
  });
  return data;
}

export async function getSincronizacionesReloj(): Promise<SincronizacionReloj[]> {
  const { data } = await apiClient.get<SincronizacionReloj[]>("/biometrico/sincronizaciones");
  return data;
}

export async function getEquiposAgente(): Promise<EquipoAcceso[]> {
  const { data } = await apiClient.get<EquipoAcceso[]>("/biometrico/equipos");
  return data;
}

/** Aprueba, rechaza o revoca un equipo del programa del reloj. */
export async function resolverEquipoAgente(
  id: string,
  accion: AccionEquipoAgente,
  datos: { motivo?: string },
): Promise<EquipoAcceso> {
  const cuerpo = accion === "aprobar" ? {} : { motivo: datos.motivo?.trim() || undefined };
  const { data } = await apiClient.post<EquipoAcceso>(
    `/biometrico/equipos/${id}/${accion}`,
    cuerpo,
  );
  return data;
}

const sinVacios = <T extends object>(filtros: T) =>
  Object.fromEntries(Object.entries(filtros).filter(([, v]) => v !== undefined && v !== ""));

export async function getMarcasRechazadas(
  filtros: FiltrosMarcasRechazadas,
): Promise<MarcasRechazadasPagina> {
  const { data } = await apiClient.get<MarcasRechazadasPagina>("/biometrico/marcas-rechazadas", {
    params: sinVacios(filtros),
  });
  return data;
}

export async function getResumenMarcasRechazadas(
  rango: Pick<FiltrosMarcasRechazadas, "desde" | "hasta">,
): Promise<ResumenMarcasRechazadas> {
  const { data } = await apiClient.get<ResumenMarcasRechazadas>(
    "/biometrico/marcas-rechazadas/resumen",
    { params: sinVacios(rango) },
  );
  return data;
}

export async function reprocesarMarcas(
  codigoUsuario: string,
  relojSerie?: string,
): Promise<ReprocesarMarcasResultado> {
  const { data } = await apiClient.post<ReprocesarMarcasResultado>(
    "/biometrico/marcas-rechazadas/reprocesar",
    { codigoUsuario, relojSerie },
  );
  return data;
}

export async function descartarMarcas(
  ids: string[],
  motivo: string,
): Promise<{ descartadas: number }> {
  const { data } = await apiClient.post<{ descartadas: number }>(
    "/biometrico/marcas-rechazadas/descartar",
    { ids, motivo },
  );
  return data;
}

export async function getUsuariosReloj(
  filtros: FiltrosUsuariosReloj,
): Promise<UsuariosRelojPagina> {
  const { data } = await apiClient.get<UsuariosRelojPagina>("/biometrico/usuarios-reloj", {
    params: sinVacios({
      ...filtros,
      estado: filtros.estado === "todos" ? undefined : filtros.estado,
    }),
  });
  return data;
}

export async function getResumenUsuariosReloj(relojSerie?: string): Promise<ResumenUsuariosReloj> {
  const { data } = await apiClient.get<ResumenUsuariosReloj>("/biometrico/usuarios-reloj/resumen", {
    params: sinVacios({ relojSerie }),
  });
  return data;
}

export async function getPersonasSinCodigo(filtros: {
  busqueda?: string;
  pagina?: number;
  limite?: number;
}): Promise<PersonasSinCodigoPagina> {
  const { data } = await apiClient.get<PersonasSinCodigoPagina>("/biometrico/personas-sin-codigo", {
    params: sinVacios(filtros),
  });
  return data;
}

"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiClientError } from "@/lib/api-client";
import { toast } from "@/lib/toast";
import {
  asignarCodigoBiometrico,
  descartarMarcas,
  getCodigoBiometrico,
  getEquiposAgente,
  getMarcasRechazadas,
  getPersonasSinCodigo,
  getResumenUsuariosReloj,
  getUsuariosReloj,
  getResumenMarcasRechazadas,
  getProgramacionBiometrico,
  getSincronizacionesReloj,
  guardarProgramacionBiometrico,
  quitarCodigoBiometrico,
  reprocesarMarcas,
  resolverEquipoAgente,
} from "../api";
import { ACCION_EQUIPO_AGENTE_TEXTOS } from "../consts";
import type {
  AccionEquipoAgente,
  FiltrosMarcasRechazadas,
  FiltrosUsuariosReloj,
  HoraProgramada,
} from "../types";

export const biometricoKeys = {
  all: ["biometrico"] as const,
  programacion: () => [...biometricoKeys.all, "programacion"] as const,
  sincronizaciones: () => [...biometricoKeys.all, "sincronizaciones"] as const,
  marcas: () => [...biometricoKeys.all, "marcas-rechazadas"] as const,
  equipos: () => [...biometricoKeys.all, "equipos"] as const,
  usuarios: () => [...biometricoKeys.all, "usuarios-reloj"] as const,
  personasSinCodigo: () => [...biometricoKeys.all, "personas-sin-codigo"] as const,
  codigo: (personaId: string) => [...biometricoKeys.all, "codigo", personaId] as const,
};

export function useCodigoBiometrico(personaId: string | undefined) {
  return useQuery({
    queryKey: biometricoKeys.codigo(personaId ?? ""),
    queryFn: () => getCodigoBiometrico(personaId as string),
    enabled: Boolean(personaId),
    staleTime: 0,
  });
}

export function useAsignarCodigoBiometrico() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ personaId, codigo }: { personaId: string; codigo: string }) =>
      asignarCodigoBiometrico(personaId, codigo),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: biometricoKeys.codigo(data.personaId) });
      void queryClient.invalidateQueries({ queryKey: biometricoKeys.usuarios() });
      void queryClient.invalidateQueries({ queryKey: biometricoKeys.personasSinCodigo() });
      toast.success(data.mensaje);
    },
    onError: (error: ApiClientError) => toast.error(error.message),
  });
}

export function useQuitarCodigoBiometrico() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (personaId: string) => quitarCodigoBiometrico(personaId),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: biometricoKeys.codigo(data.personaId) });
      void queryClient.invalidateQueries({ queryKey: biometricoKeys.usuarios() });
      void queryClient.invalidateQueries({ queryKey: biometricoKeys.personasSinCodigo() });
      toast.success(data.mensaje);
    },
    onError: (error: ApiClientError) => toast.error(error.message),
  });
}

export function useProgramacionBiometrico() {
  return useQuery({
    queryKey: biometricoKeys.programacion(),
    queryFn: getProgramacionBiometrico,
    staleTime: 0,
  });
}

export function useSincronizacionesReloj() {
  return useQuery({
    queryKey: biometricoKeys.sincronizaciones(),
    queryFn: getSincronizacionesReloj,
    staleTime: 1000 * 30,
  });
}

export function useGuardarProgramacionBiometrico() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (horarios: HoraProgramada[]) => guardarProgramacionBiometrico(horarios),
    onSuccess: (data) => {
      queryClient.setQueryData(biometricoKeys.programacion(), data);
      toast.success(data.mensaje);
    },
    onError: (error: ApiClientError) => toast.error(error.message),
  });
}

export function useEquiposAgente() {
  return useQuery({
    queryKey: biometricoKeys.equipos(),
    queryFn: getEquiposAgente,
    staleTime: 1000 * 30,
  });
}

export function useResolverEquipoAgente() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      accion,
      motivo,
    }: {
      id: string;
      accion: AccionEquipoAgente;
      motivo?: string;
    }) => resolverEquipoAgente(id, accion, { motivo }),
    onSuccess: (_data, { accion }) => {
      void queryClient.invalidateQueries({ queryKey: biometricoKeys.equipos() });
      toast.success(ACCION_EQUIPO_AGENTE_TEXTOS[accion].exito);
    },
    onError: (error: ApiClientError) => toast.error(error.message),
  });
}

export function useMarcasRechazadas(filtros: FiltrosMarcasRechazadas) {
  return useQuery({
    queryKey: [...biometricoKeys.marcas(), "lista", filtros] as const,
    queryFn: () => getMarcasRechazadas(filtros),
    staleTime: 1000 * 30,
    placeholderData: (previa) => previa,
  });
}

export function useResumenMarcasRechazadas(
  rango: Pick<FiltrosMarcasRechazadas, "desde" | "hasta">,
) {
  return useQuery({
    queryKey: [...biometricoKeys.marcas(), "resumen", rango] as const,
    queryFn: () => getResumenMarcasRechazadas(rango),
    staleTime: 1000 * 30,
  });
}

/** Tras asignar el código a una persona: vuelve a procesar las marcas «sin persona» de ese código. */
export function useReprocesarMarcas() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ codigoUsuario, relojSerie }: { codigoUsuario: string; relojSerie?: string }) =>
      reprocesarMarcas(codigoUsuario, relojSerie),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: biometricoKeys.marcas() });
      toast.success(
        data.reabiertas === 0
          ? "No había marcas «sin persona» para ese código."
          : `${data.reabiertas} marca(s) reprocesada(s): ${data.procesadas} convertida(s) en asistencia, ${data.rechazadas} rechazada(s), ${data.enEspera} en espera.`,
      );
    },
    onError: (error: ApiClientError) => toast.error(error.message),
  });
}

export function useDescartarMarcas() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ ids, motivo }: { ids: string[]; motivo: string }) =>
      descartarMarcas(ids, motivo),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: biometricoKeys.marcas() });
      toast.success(`${data.descartadas} marca(s) descartada(s).`);
    },
    onError: (error: ApiClientError) => toast.error(error.message),
  });
}

/** Usuarios del reloj cruzados con las personas. `enabled` evita la consulta a quien no tiene el permiso. */
export function useUsuariosReloj(filtros: FiltrosUsuariosReloj, enabled = true) {
  return useQuery({
    queryKey: [...biometricoKeys.usuarios(), "lista", filtros] as const,
    queryFn: () => getUsuariosReloj(filtros),
    enabled,
    staleTime: 1000 * 30,
    placeholderData: (previa) => previa,
  });
}

export function useResumenUsuariosReloj(relojSerie?: string, enabled = true) {
  return useQuery({
    queryKey: [...biometricoKeys.usuarios(), "resumen", relojSerie ?? null] as const,
    queryFn: () => getResumenUsuariosReloj(relojSerie),
    enabled,
    staleTime: 1000 * 30,
  });
}

export function usePersonasSinCodigo(
  filtros: { busqueda?: string; pagina?: number; limite?: number },
  enabled = true,
) {
  return useQuery({
    queryKey: [...biometricoKeys.personasSinCodigo(), filtros] as const,
    queryFn: () => getPersonasSinCodigo(filtros),
    enabled,
    staleTime: 1000 * 30,
    placeholderData: (previa) => previa,
  });
}

"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiClientError } from "@/lib/api-client";
import { toast } from "@/lib/toast";
import {
  buscarPersonasImportacion,
  cerrarMes,
  confirmarImportacion,
  corregirMarcas,
  descartarBorrador,
  getCierreDisponible,
  getDetalleImportacion,
  ignorarSinVincular,
  listarImportaciones,
  subirExcel,
  vincularCodigo,
} from "../api";
import type { DetalleImportacion, VincularPayload } from "../types";

export const importacionKeys = {
  all: ["importacion-asistencia"] as const,
  detalle: (id: string | null) => [...importacionKeys.all, "detalle", id] as const,
};

const avisarError = (error: ApiClientError) => toast.error(error.message);

export const useImportaciones = () =>
  useQuery({ queryKey: [...importacionKeys.all, "lista"], queryFn: listarImportaciones });

export const useDetalleImportacion = (id: string | null) =>
  useQuery({
    queryKey: importacionKeys.detalle(id),
    queryFn: () => getDetalleImportacion(id as string),
    enabled: id !== null,
    staleTime: 15_000,
  });

export const useCierreDisponible = () => {
  const { data } = useQuery({
    queryKey: [...importacionKeys.all, "cierre"],
    queryFn: getCierreDisponible,
  });
  return data?.habilitada ?? false;
};

export const useBuscarPersonasImportacion = (q: string) =>
  useQuery({
    queryKey: [...importacionKeys.all, "personas", q],
    queryFn: () => buscarPersonasImportacion(q),
    enabled: q.length >= 3,
  });

/** Las mutaciones que devuelven el mes recalculado lo dejan directo en la caché. */
function useMutacionDeDetalle<V>(
  id: string | null,
  fn: (variables: V) => Promise<DetalleImportacion>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (detalle) => queryClient.setQueryData(importacionKeys.detalle(id), detalle),
    onError: avisarError,
  });
}

export function useSubirExcel(alTerminar: (detalle: DetalleImportacion) => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ mes, archivo }: { mes: string; archivo: File }) => subirExcel(mes, archivo),
    onSuccess: (detalle) => {
      queryClient.setQueryData(importacionKeys.detalle(detalle.id), detalle);
      void queryClient.invalidateQueries({ queryKey: [...importacionKeys.all, "lista"] });
      alTerminar(detalle);
    },
    onError: avisarError,
  });
}

export const useVincular = (id: string | null) =>
  useMutacionDeDetalle(id, (payload: VincularPayload) => vincularCodigo(id as string, payload));

export const useIgnorarSinVincular = (id: string | null) =>
  useMutacionDeDetalle(id, () => ignorarSinVincular(id as string));

export const useCorregirMarcas = (id: string | null) =>
  useMutacionDeDetalle(id, (payload: { codigo: string; fecha: string; marcas: string[] }) =>
    corregirMarcas(id as string, payload),
  );

export function useConfirmar(id: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reemplazar: boolean) => confirmarImportacion(id as string, reemplazar),
    onSuccess: (respuesta) => {
      void queryClient.invalidateQueries({ queryKey: importacionKeys.all });
      toast.success(respuesta.mensaje);
    },
    onError: avisarError,
  });
}

export function useCerrarMes(id: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => cerrarMes(id as string),
    onSuccess: (respuesta) => {
      void queryClient.invalidateQueries({ queryKey: importacionKeys.all });
      toast.success(respuesta.mensaje);
    },
    onError: avisarError,
  });
}

export function useDescartar(id: string | null, alTerminar: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => descartarBorrador(id as string),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: importacionKeys.all });
      alTerminar();
    },
    onError: avisarError,
  });
}

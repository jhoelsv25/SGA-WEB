import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { catalogosApi } from "./api";
import type { ClaveCatalogo, ValorCatalogo, ValorInput } from "./types";
import { etiquetaDe, opcionesDe } from "./utils";

const CLAVE_VALORES = ["catalogos"] as const;
const CLAVE_TABLA = ["tablas-sistema"] as const;
const SIN_VALORES: ValorCatalogo[] = [];

/** Valores de una tabla del sistema (RF-026) para formularios, filtros y etiquetas. */
export function useCatalogo(clave: ClaveCatalogo) {
  const consulta = useQuery({
    queryKey: [...CLAVE_VALORES, clave],
    queryFn: () => catalogosApi.valores(clave),
    staleTime: 60_000,
  });
  const valores = consulta.data ?? SIN_VALORES;

  return React.useMemo(
    () => ({
      valores,
      cargando: consulta.isLoading,
      /** Nombre del valor guardado, aunque ya esté de baja. */
      etiqueta: (codigo: string | null | undefined) => etiquetaDe(valores, codigo),
      /** Solo lo disponible, más el valor que el registro ya tenía. */
      opciones: (actual?: string | null) => opcionesDe(valores, actual),
      /** Todos los valores, para filtrar registros anteriores. */
      opcionesDeFiltro: valores.map((v) => ({ value: v.codigo, label: v.nombre })),
    }),
    [valores, consulta.isLoading],
  );
}

export function useTablaSistemaQuery(slug: string) {
  return useQuery({
    queryKey: [...CLAVE_TABLA, slug],
    queryFn: () => catalogosApi.tabla(slug),
    retry: false,
  });
}

export function useGuardarValorMutation(slug: string, alGuardar?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ input, id }: { input: ValorInput; id?: string }) =>
      catalogosApi.guardar(slug, input, id),
    onSuccess: ({ mensaje }) => {
      queryClient.invalidateQueries({ queryKey: CLAVE_TABLA });
      queryClient.invalidateQueries({ queryKey: CLAVE_VALORES });
      toast.success(mensaje);
      alGuardar?.();
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/features/auth";
import { toast } from "@/lib/toast";
import {
  asistirPlanificacionIa,
  comentarPlanificacion,
  comentarMiPlanificacion,
  copiarPlanificacion,
  crearDesempeno,
  editarDesempeno,
  getAreas,
  getCabecera,
  getCompetencias,
  getDesempenos,
  getDocumento,
  getDocumentoSupervision,
  getEnfoques,
  getEstudiantes,
  getEstadoIaPlanificacion,
  getHistorial,
  getHistorialSupervision,
  getOpciones,
  getPanelSupervision,
  getPlanificacion,
  getPredeterminados,
  getPlanificacionSupervision,
  getSemana,
  getTemasPrevios,
  guardarPlanificacion,
  marcarLista,
  registrarHorasReales,
  cambiarCatalogoCurricular,
} from "../api";
import type {
  AsistirIaPayload,
  FiltroHistorial,
  GuardarPlanificacionPayload,
  HorasRealesPayload,
  Planificacion,
} from "../types";

export const planKeys = {
  all: ["planificacion-sesiones"] as const,
  semana: (fecha?: string) => [...planKeys.all, "semana", fecha ?? "hoy"] as const,
  detalle: (id: string) => [...planKeys.all, "detalle", id] as const,
  documento: (id: string) => [...planKeys.all, "documento", id] as const,
  catalogo: ["catalogo-curricular"] as const,
  supervision: (fecha?: string) => [...planKeys.all, "supervision", fecha ?? "hoy"] as const,
  supervisionDetalle: (id: string) => [...planKeys.all, "supervision-detalle", id] as const,
};

export function useSemana(fecha?: string) {
  return useQuery({ queryKey: planKeys.semana(fecha), queryFn: () => getSemana(fecha) });
}

export function useEstadoIaPlanificacion() {
  return useQuery({
    queryKey: [...planKeys.all, "ia-estado"] as const,
    queryFn: getEstadoIaPlanificacion,
    staleTime: 300_000,
    retry: false,
  });
}

export function useAsistirPlanificacionIa() {
  return useMutation({
    mutationFn: (payload: AsistirIaPayload) => asistirPlanificacionIa(payload),
    onSuccess: (r) => {
      toast.success(r.mensaje);
    },
    onError: (e: Error) => {
      toast.error(e.message);
    },
  });
}

export function usePlanificacion(id?: string) {
  return useQuery({
    queryKey: planKeys.detalle(id ?? ""),
    queryFn: () => getPlanificacion(id as string),
    enabled: Boolean(id),
  });
}

export function usePredeterminados(habilitado: boolean, horarioId?: string) {
  return useQuery({
    queryKey: ["planificacion-sesiones", "predeterminados", horarioId ?? ""] as const,
    queryFn: () => getPredeterminados(horarioId),
    enabled: habilitado,
    gcTime: 0,
  });
}

export function useEstudiantes(horarioId: string, secciones: string[]) {
  return useQuery({
    queryKey: [...planKeys.all, "estudiantes", horarioId, secciones] as const,
    queryFn: () => getEstudiantes(horarioId, secciones),
    enabled: Boolean(horarioId),
  });
}

export function useCabecera(fecha: string) {
  return useQuery({
    queryKey: [...planKeys.all, "cabecera", fecha] as const,
    queryFn: () => getCabecera(fecha),
    enabled: Boolean(fecha),
  });
}

export function useDocumento(id?: string, habilitado = true) {
  return useQuery({
    queryKey: planKeys.documento(id ?? ""),
    queryFn: () => getDocumento(id as string),
    enabled: Boolean(id) && habilitado,
  });
}

export function useDocumentoSupervision(id: string) {
  return useQuery({
    queryKey: [...planKeys.documento(id), "supervision"],
    queryFn: () => getDocumentoSupervision(id),
  });
}

export function useAreas() {
  return useQuery({
    queryKey: [...planKeys.catalogo, "areas"],
    queryFn: getAreas,
    staleTime: 300_000,
  });
}

export function useCompetencias(area?: string) {
  return useQuery({
    queryKey: [...planKeys.catalogo, "competencias", area ?? "todas"],
    queryFn: () => getCompetencias(area),
    staleTime: 300_000,
  });
}

export function useDesempenos(competenciaId?: string, grado?: number) {
  return useQuery({
    queryKey: [...planKeys.catalogo, "desempenos", competenciaId, grado ?? "todos"],
    queryFn: () => getDesempenos(competenciaId as string, grado),
    enabled: Boolean(competenciaId),
    staleTime: 300_000,
  });
}

export function useEnfoques() {
  return useQuery({
    queryKey: [...planKeys.catalogo, "enfoques"],
    queryFn: getEnfoques,
    staleTime: 300_000,
  });
}

export function useOpciones() {
  return useQuery({
    queryKey: [...planKeys.catalogo, "opciones"],
    queryFn: () => getOpciones(),
    staleTime: 300_000,
  });
}

export function useGuardarPlanificacion(silencioso = false) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: GuardarPlanificacionPayload) => guardarPlanificacion(payload),
    onSuccess: (r) => {
      if (!silencioso) toast.success(r.mensaje);
      qc.setQueryData(planKeys.detalle(r.planificacion.id), r.planificacion);
      void qc.invalidateQueries({ queryKey: [...planKeys.all, "semana"] });
      void qc.invalidateQueries({ queryKey: planKeys.documento(r.planificacion.id) });
    },
    onError: (e: Error) => {
      if (!silencioso) toast.error(e.message);
    },
  });
}

export function useMarcarLista() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => marcarLista(id),
    onSuccess: (r) => {
      toast.success(r.mensaje);
      qc.setQueryData(planKeys.detalle(r.planificacion.id), r.planificacion);
      void qc.invalidateQueries({ queryKey: [...planKeys.all, "semana"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useCopiarPlanificacion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; destinos: { horarioId: string; fecha: string }[] }) =>
      copiarPlanificacion(v.id, v.destinos),
    onSuccess: (r) => {
      toast.success(r.mensaje);
      void qc.invalidateQueries({ queryKey: [...planKeys.all, "semana"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useCambiarCatalogoCurricular() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: cambiarCatalogoCurricular,
    onSuccess: (r) => {
      toast.success(r.mensaje);
      void qc.invalidateQueries({ queryKey: planKeys.catalogo });
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

// ─── Supervisión ───
export function usePanelSupervision(fecha?: string) {
  return useQuery({
    queryKey: planKeys.supervision(fecha),
    queryFn: () => getPanelSupervision(fecha),
  });
}

export function usePlanificacionSupervision(id: string) {
  return useQuery({
    queryKey: planKeys.supervisionDetalle(id),
    queryFn: () => getPlanificacionSupervision(id),
  });
}

export function useComentarPlanificacion(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (texto: string) => comentarPlanificacion(id, texto),
    onSuccess: (r) => {
      toast.success(r.mensaje);
      void qc.invalidateQueries({ queryKey: planKeys.supervisionDetalle(id) });
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

/** Temas que el docente ya usó (autocompletar); se piden una vez por sesión de trabajo. */
export function useTemasPrevios() {
  return useQuery({
    queryKey: [...planKeys.all, "temas"],
    queryFn: getTemasPrevios,
    staleTime: 5 * 60_000,
  });
}

/** El docente comenta en el hilo de su planificación; se ve al instante en la ficha. */
export function useComentarMiPlanificacion(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (texto: string) => comentarMiPlanificacion(id, texto),
    onSuccess: (r) => {
      qc.setQueryData<Planificacion>(planKeys.detalle(id), (p) =>
        p ? { ...p, comentarios: r.comentarios } : p,
      );
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useRegistrarHorasReales() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { sesionId: string; payload: HorasRealesPayload }) =>
      registrarHorasReales(v.sesionId, v.payload),
    onSuccess: (r) => {
      toast.success(r.mensaje);
      void qc.invalidateQueries({ queryKey: [...planKeys.all, "supervision"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

// ─── Catálogo (Dirección) ───
export function useCrearDesempeno() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: crearDesempeno,
    onSuccess: () => {
      toast.success("Desempeño agregado.");
      void qc.invalidateQueries({ queryKey: planKeys.catalogo });
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useEditarDesempeno() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; texto: string }) => editarDesempeno(v.id, v.texto),
    onSuccess: () => {
      toast.success("Desempeño corregido. Las sesiones ya planificadas conservan su texto.");
      void qc.invalidateQueries({ queryKey: planKeys.catalogo });
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useEsDocente() {
  const { data } = useSession();
  const rol = data?.user.activeRoleName ?? data?.user.roles?.[0] ?? "";
  return rol === "Docente";
}

export function useHistorial(filtro: FiltroHistorial, supervision: boolean, habilitado = true) {
  return useQuery({
    queryKey: [...planKeys.all, "historial", supervision, filtro],
    queryFn: () => (supervision ? getHistorialSupervision(filtro) : getHistorial(filtro)),
    enabled: habilitado,
  });
}

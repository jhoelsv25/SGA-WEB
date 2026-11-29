export const ESTADOS_PENDIENTE = [
  { value: "pendiente", label: "Pendiente", tone: "warning" },
  { value: "en_curso", label: "En curso", tone: "info" },
  { value: "resuelto", label: "Resuelto", tone: "success" },
  { value: "descartado", label: "Descartado", tone: "neutral" },
] as const;

export type EstadoPendiente = (typeof ESTADOS_PENDIENTE)[number]["value"];

export interface PendienteProyecto {
  id: string;
  codigo: string | null;
  titulo: string;
  detalle: string | null;
  responsable: string;
  estado: EstadoPendiente;
  respuesta: string | null;
  actualizadoEn: string;
}

export interface PendienteInput {
  codigo?: string;
  titulo: string;
  detalle?: string;
  responsable: string;
  estado?: EstadoPendiente;
  respuesta?: string;
}

export const estadoDe = (valor: EstadoPendiente) =>
  ESTADOS_PENDIENTE.find((e) => e.value === valor) ?? ESTADOS_PENDIENTE[0];

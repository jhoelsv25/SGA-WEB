export type EstadoPlanificacion = "borrador" | "lista" | "ejecutada";
export type EstadoBloque = EstadoPlanificacion | "sin_planificar";
export type Momento = "inicio" | "desarrollo" | "cierre";

export interface Bloque {
  horarioId: string;
  cursoSeccionId: string;
  docenteId: string;
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
  cursoNombre: string;
  areaCurricular: string;
  seccionNombre: string;
  gradoNumero: number;
  gradoNombre: string;
}

export interface BloqueSemana {
  fecha: string;
  bloque: Bloque;
  planificacionId: string | null;
  titulo: string | null;
  estado: EstadoBloque;
}

export interface Semana {
  desde: string;
  hasta: string;
  bloques: BloqueSemana[];
}

export interface DesempenoPlanificado {
  desempenoId: string | null;
  base: string | null;
  texto: string;
}

export interface CompetenciaPlanificada {
  orden: number;
  competenciaId: string;
  competenciaTexto: string;
  capacidades: string[];
  desempenos: DesempenoPlanificado[];
  campoTematico: string | null;
}

export interface MomentoPlanificado {
  momento: Momento;
  actividades: string | null;
  minutos: number | null;
}

export interface ComentarioPlanificacion {
  id: string;
  usuarioId: string;
  autor: string;
  texto: string;
  creadoEn: string;
}

export interface TransversalPlanificada {
  competenciaId: string;
  capacidades: string[];
  desempeno?: string;
}

export interface EnfoquePlanificado {
  enfoqueId: string;
  valores: string[];
  acciones: string[];
}

export interface Materiales {
  impresos?: string[];
  manipulativos?: string[];
  digitales?: string[];
  recursos?: string[];
  comunidad?: string[];
}

export interface ConceptoMapa {
  concepto: string;
  definicion: string;
}

export interface Predeterminados {
  numero: number | null;
  unidad: string | null;
  coordinador: string | null;
  acuerdos: string[];
}

export interface Planificacion {
  id: string;
  docenteId: string;
  docenteNombre: string;
  horarioId: string;
  sesionClaseId: string | null;
  fecha: string;
  numero: number | null;
  unidad: string | null;
  titulo: string;
  detalle: string | null;
  proposito: string | null;
  evidencia: string | null;
  criterios: string[];
  criteriosDescripcion: string[];
  finalidad: string | null;
  instrumentoCodigo: string | null;
  competenciasTransversales: TransversalPlanificada[];
  enfoques: EnfoquePlanificado[];
  materiales: Materiales;
  referencias: string[];
  producto: string | null;
  coordinador: string | null;
  acuerdos: string[];
  mapaVisual: ConceptoMapa[];
  mapaVisualTitulo: string | null;
  autoguardado?: boolean;
  seccionesAdicionales: string[];
  estado: EstadoPlanificacion;
  bloque: Bloque;
  competencias: CompetenciaPlanificada[];
  momentos: MomentoPlanificado[];
  comentarios: ComentarioPlanificacion[];
}

export interface RespuestaPlanificacion {
  mensaje: string;
  planificacion: Planificacion;
}

// ─── Catálogo ───
export interface Area {
  id: string;
  codigo: string;
  nombre: string;
}

export interface CompetenciaCatalogo {
  id: string;
  numero: number;
  tipo: "area" | "transversal";
  nombre: string;
  areaCodigo: string | null;
  activo: boolean;
  /** Solo las activas, para ofrecerlas. */
  capacidades: string[];
  todasLasCapacidades: ElementoCurricular[];
}

export interface DesempenoCatalogo {
  id: string;
  competenciaId: string;
  grado: number;
  orden: number;
  texto: string;
}

/** Se da de baja sin borrar (RF-026). */
export interface ElementoCurricular {
  id: string;
  nombre: string;
  activo: boolean;
}

export interface ValorEnfoque {
  id: string;
  nombre: string;
  activo: boolean;
  acciones: string[];
}

export interface EnfoqueCatalogo {
  id: string;
  nombre: string;
  activo: boolean;
  valores: ValorEnfoque[];
}

export interface OpcionCatalogo {
  tipo: string;
  codigo: string;
  nombre: string;
  /** Activa y vigente: se puede elegir (RF-026). */
  disponible: boolean;
}

// ─── Payloads ───
export interface GuardarPlanificacionPayload {
  horarioId: string;
  fecha: string;
  numero?: number;
  unidad?: string;
  titulo: string;
  detalle?: string;
  proposito?: string;
  evidencia?: string;
  criterios?: string[];
  criteriosDescripcion?: string[];
  finalidad?: string;
  instrumentoCodigo?: string;
  competencias?: {
    competenciaId: string;
    capacidades: string[];
    desempenos: { desempenoId?: string; texto: string }[];
    campoTematico?: string;
  }[];
  competenciasTransversales?: TransversalPlanificada[];
  enfoques?: EnfoquePlanificado[];
  materiales?: Materiales;
  referencias?: string[];
  producto?: string;
  coordinador?: string;
  acuerdos?: string[];
  mapaVisual?: ConceptoMapa[];
  mapaVisualTitulo?: string;
  autoguardado?: boolean;
  seccionesAdicionales?: string[];
  momentos?: { momento: Momento; actividades?: string; minutos?: number }[];
}

/** Datos que pone el sistema en la cabecera de la hoja. */
export type CabeceraSesion = Pick<DocumentoSesion, "lema" | "institucion" | "bimestre"> & {
  docente: string | null;
};

export interface DocumentoSesion {
  lema: string;
  institucion: string;
  docente: string;
  coordinador: string | null;
  area: string;
  bimestre: string | null;
  unidad: string | null;
  nivelGrado: string;
  fechaInicio: string;
  fechaFin: string;
  secciones: string[];
  duracionMin: number;
  numero: number | null;
  titulo: string;
  proposito: string | null;
  competencias: CompetenciaPlanificada[];
  enfoques: { enfoque: string; valores: string[]; acciones: string[] }[];
  transversales: { competencia: string; capacidades: string[]; actividad: string | null }[];
  momentos: MomentoPlanificado[];
  mapaVisual: ConceptoMapa[];
  mapaVisualTitulo: string | null;
  criterios: string[];
  criteriosDescripcion: string[];
  finalidad: string | null;
  evidencia: string | null;
  producto: string | null;
  instrumento: string | null;
  acuerdos: string[];
  materiales: { recursos: string[]; comunidad: string[] };
  listasCotejo: { seccion: string; estudiantes: string[] }[];
  borrador: boolean;
}

export interface ItemHistorial {
  id: string;
  fecha: string;
  numero: number | null;
  titulo: string;
  estado: EstadoPlanificacion;
  docenteId: string;
  docenteNombre: string;
  horaInicio: string;
  horaFin: string;
  cursoNombre: string;
  seccionNombre: string;
  gradoNombre: string;
  comentarios: number;
}

export interface FiltroHistorial {
  desde: string;
  hasta: string;
  estado?: EstadoPlanificacion;
  docenteId?: string;
}

export interface SesionSupervision {
  sesionId: string;
  estadoSesion: string;
  horaInicio: string;
  horaFin: string;
  docenteNombre: string;
  cursoNombre: string;
  seccionNombre: string;
  gradoNombre: string;
  planificacionId: string | null;
  planificacionEstado: EstadoPlanificacion | null;
  planificacionTitulo: string | null;
  verificacionEnAula: boolean | null;
  sinPlanificacion: boolean;
}

export interface PanelSupervision {
  fecha: string;
  sesiones: SesionSupervision[];
}

export interface HorasRealesPayload {
  enAula: boolean;
  horaInicio?: string;
  horaFin?: string;
  observacion?: string;
}

export interface ArchivoDescargado {
  blob: Blob;
  nombre: string;
}

export type CambioCurricular =
  | { tipo: "competencia"; nombre: string; areaCodigo?: string }
  | { tipo: "enfoque"; nombre: string }
  | { tipo: "capacidad" | "valor"; padreId: string; nombre: string }
  | { tipo: "estado"; nivel: NivelCurricular; id: string; activo: boolean };

export type NivelCurricular = "competencia" | "capacidad" | "enfoque" | "valor";

// ─── Asistente IA ───
export type ModoAplicacionIa = "solo_vacios" | "reemplazar";

export interface AsistirIaPayload {
  horarioId: string;
  tema: string;
  competenciaId?: string;
  indicaciones?: string;
}

export interface SugerenciaPlanificacionIa {
  titulo: string;
  proposito: string;
  competencias: {
    competenciaId: string;
    capacidades: string[];
    desempenos: { desempenoId?: string; texto: string }[];
    campoTematico: string;
  }[];
  enfoques: EnfoquePlanificado[];
  competenciasTransversales: TransversalPlanificada[];
  momentos: { momento: Momento; actividades: string; minutos: number }[];
  mapaVisual: ConceptoMapa[];
  mapaVisualTitulo: string | null;
  criterios: string[];
  criteriosDescripcion: string[];
  finalidad: string;
  evidencia: string;
  producto: string;
  instrumentoCodigo?: string;
  acuerdos: string[];
  materiales: {
    recursos: string[];
    comunidad: string[];
  };
}

export interface RespuestaAsistirIa {
  sugerencia: SugerenciaPlanificacionIa;
  modelo: string;
  mensaje: string;
}

export interface SeccionEstudiantes {
  seccion: string;
  estudiantes: string[];
}

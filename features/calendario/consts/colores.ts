/** Colores de un tipo de evento: punto o barra, texto sobre el relleno y casilla. */
export interface ColorDeEvento {
  fondo: string;
  texto: string;
  casilla: string;
}

/** Los tipos iniciales conservan su color; los que agregue el colegio (RF-026) usan el neutro. */
const COLORES: Record<string, ColorDeEvento> = {
  feriado: {
    fondo: "bg-destructive",
    texto: "text-white",
    casilla:
      "border-destructive data-checked:border-destructive data-checked:bg-destructive dark:data-checked:bg-destructive",
  },
  suspension: {
    fondo: "bg-warning",
    texto: "text-warning-foreground",
    casilla:
      "border-warning data-checked:border-warning data-checked:bg-warning dark:data-checked:bg-warning",
  },
  jornada_pedagogica: {
    fondo: "bg-info",
    texto: "text-info-foreground",
    casilla: "border-info data-checked:border-info data-checked:bg-info dark:data-checked:bg-info",
  },
  reunion: {
    fondo: "bg-primary",
    texto: "text-primary-foreground",
    casilla:
      "border-primary data-checked:border-primary data-checked:bg-primary dark:data-checked:bg-primary",
  },
  actividad: {
    fondo: "bg-success",
    texto: "text-success-foreground",
    casilla:
      "border-success data-checked:border-success data-checked:bg-success dark:data-checked:bg-success",
  },
  examen: {
    fondo: "bg-violet-600",
    texto: "text-white",
    casilla:
      "border-violet-600 data-checked:border-violet-600 data-checked:bg-violet-600 dark:data-checked:bg-violet-600",
  },
};

const NEUTRO: ColorDeEvento = {
  fondo: "bg-slate-600",
  texto: "text-white",
  casilla:
    "border-slate-600 data-checked:border-slate-600 data-checked:bg-slate-600 dark:data-checked:bg-slate-600",
};

export const colorDeEvento = (tipo: string): ColorDeEvento => COLORES[tipo] ?? NEUTRO;

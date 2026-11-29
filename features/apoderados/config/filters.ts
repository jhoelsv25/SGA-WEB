import type { ListFilterDef } from "@/components/common/list-toolbar/filters";

export const apoderadoFilterDefs: readonly ListFilterDef[] = [
  {
    type: "search",
    key: "search",
    placeholder: "Buscar por DNI, nombres, apellidos, teléfono u ocupación...",
  },
  {
    type: "select",
    key: "gradoInstruccion",
    label: "Instrucción",
    // Las opciones salen de la tabla del sistema (RF-026)
    options: [{ label: "Todos los niveles", value: "all" }],
  },
] as const;

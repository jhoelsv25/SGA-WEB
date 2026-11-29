import type { ListFilterDef } from "@/components/common/list-toolbar/filters";

export const docenteFilterDefs: readonly ListFilterDef[] = [
  {
    type: "search",
    key: "search",
    placeholder: "Buscar por código, DNI o apellidos del docente...",
  },
  {
    type: "select",
    key: "tipoContrato",
    label: "Régimen Contrato",
    // Las opciones salen de la tabla del sistema (RF-026)
    options: [{ label: "Todos los contratos", value: "all" }],
  },
  {
    type: "select",
    key: "estado",
    label: "Estado",
    options: [
      { label: "Todos los estados", value: "all" },
      { label: "Activo", value: "activo" },
      { label: "Licencia", value: "licencia" },
      { label: "Cesado", value: "cesado" },
    ],
  },
] as const;

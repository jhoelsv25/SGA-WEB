import type { ListFilterDef } from "@/components/common/list-toolbar/filters";

export const calendarioFilterDefs: readonly ListFilterDef[] = [
  {
    type: "search",
    key: "q",
    placeholder: "Buscar por título del evento...",
  },
  {
    // Tipos desmarcados en las casillas; sin valor se ven todos. Las opciones son la tabla del
    // sistema (RF-026), por eso no se listan aquí.
    type: "multiSelect",
    key: "ocultar",
    options: [],
  },
  {
    type: "select",
    key: "clases",
    label: "Clases",
    options: [
      { label: "Con y sin clases", value: "all" },
      { label: "Suspende clases", value: "si" },
      { label: "No suspende clases", value: "no" },
    ],
  },
];

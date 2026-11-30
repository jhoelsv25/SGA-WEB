import type { Metadata } from "next";
import { MiClasePage } from "@/features/sesiones";

export const metadata: Metadata = {
  title: "Mi clase | SGA",
  description: "Clases de hoy del docente: iniciar, llamar lista y cerrar.",
};

export default function MiClaseRoute() {
  return <MiClasePage />;
}

import type { Metadata } from "next";
import { MisCalificacionesPage } from "@/features/aula-virtual";

export const metadata: Metadata = {
  title: "Mis calificaciones | SGA",
  description: "Consulta de notas de tareas, evaluaciones y retroalimentación por curso.",
};

export default function MisCalificacionesRoute() {
  return <MisCalificacionesPage />;
}

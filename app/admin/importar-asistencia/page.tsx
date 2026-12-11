import type { Metadata } from "next";
import { ImportarAsistenciaPage } from "@/features/importacion-asistencia";

export const metadata: Metadata = {
  title: "Importar asistencia | SGA",
  description: "Importación mensual de la asistencia del personal desde el Excel del reloj.",
};

export default function ImportarAsistenciaRoute() {
  return <ImportarAsistenciaPage />;
}

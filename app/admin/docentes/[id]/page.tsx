import type { Metadata } from "next";
import { DocenteDetallePage } from "@/features/docentes";

interface DocenteDetailRouteProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "Detalle del docente | SGA",
  description: "Perfil completo del docente: datos, secciones, horario e histórico",
};

export default async function DocenteDetailRoute({ params }: DocenteDetailRouteProps) {
  const { id } = await params;
  return <DocenteDetallePage docenteId={id} />;
}

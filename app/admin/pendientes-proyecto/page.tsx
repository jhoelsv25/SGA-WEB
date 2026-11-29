import type { Metadata } from "next";
import { PendientesProyectoPage } from "@/features/pendientes-proyecto";

export const metadata: Metadata = {
  title: "Pendientes del proyecto",
  description: "Lo que falta decidir o probar y de quién depende",
};

export default function AdminPendientesProyectoRoute() {
  return <PendientesProyectoPage />;
}

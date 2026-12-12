import type { Metadata } from "next";
import { MiPerfilPage } from "@/features/mi-perfil";

export const metadata: Metadata = {
  title: "Mi perfil | SGA",
  description: "Datos personales, ficha y acceso de la persona que inició sesión",
};

export default function MiPerfilRoute() {
  return <MiPerfilPage />;
}

import type { Metadata } from "next";
import { ConciliacionPage } from "@/features/marcaciones/conciliacion";

export const metadata: Metadata = {
  title: "Conciliación de marcas",
  description: "Contraste de las marcas del día por vía",
};

export default function AdminConciliacionRoute() {
  return <ConciliacionPage />;
}

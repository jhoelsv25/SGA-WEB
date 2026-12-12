import type { Metadata } from "next";
import { PortadaTablasSistema } from "@/features/catalogos/portada-tablas-sistema";

export const metadata: Metadata = { title: "Tablas del sistema" };

export default function AdminTablasSistemaRoute() {
  return <PortadaTablasSistema />;
}

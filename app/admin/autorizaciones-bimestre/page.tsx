import type { Metadata } from "next";
import { AutorizacionesBimestrePage } from "@/features/autorizaciones-bimestre";

export const metadata: Metadata = {
  title: "Bimestres cerrados",
  description: "Autorizaciones del Director para modificar un bimestre cerrado",
};

export default function AdminAutorizacionesBimestreRoute() {
  return <AutorizacionesBimestrePage />;
}

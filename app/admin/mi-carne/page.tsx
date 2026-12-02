import type { Metadata } from "next";
import { MiCarnePage } from "@/features/credenciales";

export const metadata: Metadata = {
  title: "Mi carnet | SGA",
  description: "Carnet virtual con el código QR para marcar asistencia en el kiosko.",
};

export default function MiCarneRoute() {
  return <MiCarnePage />;
}

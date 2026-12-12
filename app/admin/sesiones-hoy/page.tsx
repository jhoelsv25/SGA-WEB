import type { Metadata } from "next";
import { SesionesHoyPage } from "@/features/sesiones";

export const metadata: Metadata = {
  title: "Seguimiento de sesiones | SGA",
  description: "Seguimiento en vivo de las firmas de las sesiones de clase.",
};

export default function SesionesHoyRoute() {
  return (
    <div className="space-y-4">
      <SesionesHoyPage />
    </div>
  );
}

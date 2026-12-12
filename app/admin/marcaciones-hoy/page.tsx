import type { Metadata } from "next";
import { MarcacionesHoyPage } from "@/features/marcaciones";

export const metadata: Metadata = {
  title: "Control diario de asistencia | SGA",
  description: "Panel en vivo de las marcaciones de estudiantes y personal.",
};

export default function MarcacionesHoyRoute() {
  return (
    <div className="space-y-4">
      <MarcacionesHoyPage />
    </div>
  );
}

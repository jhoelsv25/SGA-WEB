"use client";

import { ApoderadosDelEstudiante } from "@/features/apoderados/components/vinculos/apoderados-del-estudiante";

export function EstudianteFamiliaTab({
  estudianteId,
  estudianteNombre,
}: {
  estudianteId: string;
  estudianteNombre: string;
}) {
  return (
    <div className="border-border/70 bg-card rounded-2xl border p-4 shadow-xs sm:p-5">
      <ApoderadosDelEstudiante estudianteId={estudianteId} estudianteNombre={estudianteNombre} />
    </div>
  );
}

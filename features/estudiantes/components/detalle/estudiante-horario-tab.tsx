"use client";

import * as React from "react";
import Link from "next/link";
import { Calendar03Icon, Clock01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { getContrasteColor } from "@/features/horarios/utils";
import type { EstudianteDetalleBloqueHorario } from "../../types/estudiante-detalle.types";

const DIAS = [
  { num: 1, nombre: "Lunes" },
  { num: 2, nombre: "Martes" },
  { num: 3, nombre: "Miércoles" },
  { num: 4, nombre: "Jueves" },
  { num: 5, nombre: "Viernes" },
  { num: 6, nombre: "Sábado" },
];

export function EstudianteHorarioTab({
  horario,
  seccionLabel,
}: {
  horario: EstudianteDetalleBloqueHorario[];
  seccionLabel?: string | null;
}) {
  const porDia = React.useMemo(() => {
    const mapa = new Map<number, EstudianteDetalleBloqueHorario[]>();
    for (const d of DIAS) mapa.set(d.num, []);
    for (const b of horario) {
      if (b.tipoBloque !== "clase") continue;
      const lista = mapa.get(b.diaSemana);
      if (lista) lista.push(b);
    }
    return mapa;
  }, [horario]);

  const totalClases = horario.filter((h) => h.tipoBloque === "clase").length;

  if (totalClases === 0) {
    return (
      <div className="border-border/70 bg-card text-muted-foreground flex flex-col items-center justify-center gap-2 rounded-2xl border py-12 text-center text-xs shadow-xs">
        <HugeiconsIcon icon={Calendar03Icon} className="size-6 opacity-40" />
        <p>No hay horario semanal configurado para la sección actual.</p>
      </div>
    );
  }

  return (
    <div className="border-border/70 bg-card space-y-4 rounded-2xl border p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-foreground text-sm font-bold">Horario semanal de clases</h3>
          <p className="text-muted-foreground text-xs">
            {seccionLabel ? `${seccionLabel} · ` : ""}
            {totalClases} bloques semanales · Haz clic en un curso para ver al docente
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-6">
        {DIAS.map((dia) => {
          const bloques = porDia.get(dia.num) ?? [];
          return (
            <div key={dia.num} className="space-y-2">
              <div className="bg-muted/50 text-foreground flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold">
                <span>{dia.nombre}</span>
                <span className="text-muted-foreground font-mono text-[11px]">
                  {bloques.length}
                </span>
              </div>

              <div className="space-y-2">
                {bloques.length === 0 ? (
                  <p className="border-border/50 text-muted-foreground rounded-xl border border-dashed py-6 text-center text-[11px]">
                    Sin clases
                  </p>
                ) : (
                  bloques.map((b) => {
                    const bg = b.cursoColor || "#4f46e5";
                    const contraste = getContrasteColor(bg);
                    const contenido = (
                      <div
                        className="flex flex-col gap-1 rounded-xl p-2.5 shadow-2xs transition-all hover:brightness-95"
                        style={{
                          backgroundColor: contraste.backgroundColor,
                          color: contraste.color,
                          border: contraste.borderColor
                            ? `1px solid ${contraste.borderColor}`
                            : undefined,
                        }}
                      >
                        <p className="line-clamp-2 text-xs leading-tight font-bold">
                          {b.cursoNombre ?? "Clase"}
                        </p>
                        {b.docenteNombre ? (
                          <p className="truncate text-[10px] opacity-85">{b.docenteNombre}</p>
                        ) : null}
                        <p className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] font-semibold opacity-90">
                          <HugeiconsIcon icon={Clock01Icon} className="size-3 shrink-0" />
                          <span>
                            {b.horaInicio}–{b.horaFin}
                          </span>
                        </p>
                      </div>
                    );

                    return b.docenteId ? (
                      <Link
                        key={b.id}
                        href={`/admin/docentes/${b.docenteId}`}
                        title={`Ver perfil de ${b.docenteNombre ?? "docente"}`}
                        className="block"
                      >
                        {contenido}
                      </Link>
                    ) : (
                      <div key={b.id}>{contenido}</div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

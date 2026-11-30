"use client";

import type { CalculoNotaIntentos, Entrega } from "../../types";
import { ETIQUETA_CALCULO_NOTA } from "./entregas.types";

export function SelectorIntentosEntrega({
  intentos,
  entregaActivaId,
  notaConsolidada,
  calculoNotaIntentos,
  onSeleccionarIntento,
}: {
  intentos: Entrega[];
  entregaActivaId: string;
  notaConsolidada: number | null;
  calculoNotaIntentos?: CalculoNotaIntentos;
  onSeleccionarIntento: (entregaId: string) => void;
}) {
  if (intentos.length <= 1) return null;

  return (
    <div className="bg-muted/30 flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3">
      <div className="flex flex-wrap items-center gap-1.5">
        {intentos.map((intentoItem) => {
          const activo = intentoItem.id === entregaActivaId;
          return (
            <button
              key={intentoItem.id}
              type="button"
              onClick={() => onSeleccionarIntento(intentoItem.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                activo
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "bg-background hover:bg-muted text-foreground"
              }`}
            >
              <span>Intento #{intentoItem.intento}</span>
              <span
                className={`rounded px-1 py-0.5 text-[10px] font-bold ${
                  activo
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {intentoItem.nota !== null && intentoItem.nota !== undefined
                  ? `${Number(intentoItem.nota).toFixed(1)} pts`
                  : intentoItem.estado === "entregada"
                    ? "Por calificar"
                    : intentoItem.estado}
              </span>
            </button>
          );
        })}
      </div>

      {notaConsolidada !== null && (
        <div className="text-xs font-semibold">
          <span className="text-muted-foreground">
            Nota final ({ETIQUETA_CALCULO_NOTA[calculoNotaIntentos ?? "mas_alta"]}):{" "}
          </span>
          <span className="text-primary font-bold">{notaConsolidada.toFixed(1)} / 20</span>
        </div>
      )}
    </div>
  );
}

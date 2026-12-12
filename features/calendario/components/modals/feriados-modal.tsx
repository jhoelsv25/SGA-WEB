"use client";

import * as React from "react";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FeriadoNacional } from "../../api";
import { useCambiarFeriadoMutation, useFeriadosQuery } from "../../hooks";

const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

function fechaCorta(fecha: string): string {
  const [a, m, d] = fecha.split("-").map(Number);
  const dia = DIAS[new Date(Date.UTC(a, m - 1, d)).getUTCDay()];
  return `${dia} ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}`;
}

/**
 * Feriados nacionales del año (cargados por migración de 2026 a 2050). No se borran: se dan de baja
 * con un motivo y se pueden reactivar; la baja también los saca del calendario escolar.
 */
export function FeriadosModal({
  open,
  onOpenChange,
  anioInicial,
}: {
  open: boolean;
  onOpenChange: (abierto: boolean) => void;
  anioInicial: number;
}) {
  const [anio, setAnio] = React.useState(anioInicial);
  const consulta = useFeriadosQuery(anio, open);
  const cambiar = useCambiarFeriadoMutation();
  const [deBaja, setDeBaja] = React.useState<FeriadoNacional | null>(null);
  const [motivo, setMotivo] = React.useState("");

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title="Feriados nacionales"
      description="D. Leg. 713 y leyes que lo modifican. Dar de baja un feriado lo quita del calendario sin borrarlo."
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Button variant="outline" size="sm" onClick={() => setAnio((a) => a - 1)}>
            ← {anio - 1}
          </Button>
          <span className="text-base font-semibold">{anio}</span>
          <Button variant="outline" size="sm" onClick={() => setAnio((a) => a + 1)}>
            {anio + 1} →
          </Button>
        </div>

        {consulta.isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : (consulta.data ?? []).length === 0 ? (
          <p className="text-muted-foreground py-6 text-center text-sm">
            No hay feriados cargados para {anio}.
          </p>
        ) : (
          <ul className="divide-y rounded-xl border">
            {(consulta.data ?? []).map((f) => (
              <li key={f.id} className="flex items-center gap-3 px-3 py-2">
                <span className="text-muted-foreground w-20 shrink-0 text-xs tabular-nums">
                  {fechaCorta(f.fecha)}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-sm font-medium ${f.vigente ? "" : "text-muted-foreground line-through"}`}
                  >
                    {f.nombre}
                  </p>
                  <p className="text-muted-foreground truncate text-xs">
                    {f.vigente ? f.norma : `De baja: ${f.motivoBaja ?? "sin motivo"}`}
                  </p>
                </div>
                {f.vigente ? (
                  <StatusBadge tone="success" size="sm">
                    Vigente
                  </StatusBadge>
                ) : (
                  <StatusBadge tone="neutral" size="sm">
                    De baja
                  </StatusBadge>
                )}
                {f.vigente ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setDeBaja(f);
                      setMotivo("");
                    }}
                  >
                    Dar de baja
                  </Button>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={cambiar.isPending}
                    onClick={() => cambiar.mutate({ id: f.id })}
                  >
                    Reactivar
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}

        {deBaja && (
          <div className="bg-muted/50 space-y-2 rounded-xl border p-3">
            <p className="text-sm">
              Dar de baja <strong>{deBaja.nombre}</strong> ({fechaCorta(deBaja.fecha)}). Indique el
              motivo:
            </p>
            <Input
              autoFocus
              value={motivo}
              maxLength={500}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ej.: El Gobierno trasladó el feriado"
            />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setDeBaja(null)}>
                Cancelar
              </Button>
              <Button
                size="sm"
                disabled={motivo.trim().length < 3 || cambiar.isPending}
                onClick={() =>
                  cambiar.mutate(
                    { id: deBaja.id, motivo: motivo.trim() },
                    { onSuccess: () => setDeBaja(null) },
                  )
                }
              >
                Confirmar baja
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

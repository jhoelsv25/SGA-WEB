"use client";

import { Key01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { exportDataToSpreadsheet } from "@/lib/export-data";
import type { ClaveGenerada } from "../types";
import { useGenerarClaves } from "../hooks";

const exportar = (claves: ClaveGenerada[]) =>
  exportDataToSpreadsheet<ClaveGenerada>({
    filename: "codigos-de-marcado",
    sheetName: "Códigos",
    data: claves,
    columns: [
      { key: "nombreCompleto", header: "Persona" },
      { key: "documento", header: "Documento" },
      { key: "codigo", header: "Código" },
      { key: "verificacion", header: "Verificación" },
    ],
  });

/** RF-007 V9: genera la clave de todo el personal que no la tiene y entrega la lista una vez. */
export function GenerarClaves({ onCerrar }: { onCerrar: () => void }) {
  const generar = useGenerarClaves();
  const resultado = generar.data;

  return (
    <Modal
      open
      onOpenChange={(abierto) => !abierto && !generar.isPending && onCerrar()}
      title="Códigos de marcado del personal"
      description="Se generan solo para quienes tienen carné activo y todavía no tienen código."
      icon={Key01Icon}
      size="lg"
    >
      <div className="space-y-4 text-sm">
        {resultado ? (
          <>
            <p>
              {resultado.generadas.length === 0
                ? "No había personal pendiente de recibir código."
                : `Se generaron ${resultado.generadas.length} códigos. Descargue la lista ahora: las verificaciones no se pueden volver a consultar.`}
            </p>
            {resultado.sinCarne > 0 && (
              <p className="text-muted-foreground">
                {resultado.sinCarne} persona(s) del personal no tienen carné activo. Emítales el
                carné y vuelva a generar.
              </p>
            )}
            {resultado.generadas.length > 0 && (
              <div className="border-border/60 max-h-72 overflow-auto rounded-xl border">
                <table className="w-full text-left">
                  <thead className="bg-muted/50 sticky top-0">
                    <tr>
                      <th className="p-2">Persona</th>
                      <th className="p-2">Código</th>
                      <th className="p-2">Verificación</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultado.generadas.map((c) => (
                      <tr key={c.personaId} className="border-border/60 border-t">
                        <td className="p-2">{c.nombreCompleto}</td>
                        <td className="p-2 font-mono font-semibold">{c.codigo}</td>
                        <td className="p-2 font-mono font-semibold">{c.verificacion}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <p>Quienes ya tienen código lo conservan.</p>
        )}
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCerrar}
            disabled={generar.isPending}
            className="min-h-10"
          >
            {resultado ? "Cerrar" : "Cancelar"}
          </Button>
          {resultado ? (
            resultado.generadas.length > 0 && (
              <Button
                type="button"
                onClick={() => exportar(resultado.generadas)}
                className="min-h-10"
              >
                Descargar lista (Excel)
              </Button>
            )
          ) : (
            <Button
              type="button"
              onClick={() => generar.mutate()}
              disabled={generar.isPending}
              className="min-h-10 gap-2"
            >
              {generar.isPending ? (
                <Spinner className="size-4" />
              ) : (
                <HugeiconsIcon icon={Key01Icon} className="size-4" />
              )}
              Generar códigos
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}

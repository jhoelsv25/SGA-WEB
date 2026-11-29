"use client";

import * as React from "react";
import { ConfirmDialog } from "./confirm-dialog";

export interface PedidoDeBaja {
  titulo: string;
  detalle: string;
  confirmar: () => void;
}

/** Pregunta «Sí / No» antes de dar de baja o desactivar un dato. Hay que pintar `dialogoBaja`. */
export function useConfirmarBaja() {
  // El pedido se conserva al cerrar para que el texto no cambie durante la animación
  const [pedido, setPedido] = React.useState<PedidoDeBaja | null>(null);
  const [abierto, setAbierto] = React.useState(false);

  const pedirBaja = React.useCallback((nuevo: PedidoDeBaja) => {
    setPedido(nuevo);
    setAbierto(true);
  }, []);

  const dialogoBaja = (
    <ConfirmDialog
      open={abierto}
      onOpenChange={setAbierto}
      title={pedido?.titulo}
      description={pedido?.detalle}
      confirmText="Sí"
      cancelText="No"
      variant="warning"
      onConfirm={() => pedido?.confirmar()}
    />
  );

  return { pedirBaja, dialogoBaja };
}

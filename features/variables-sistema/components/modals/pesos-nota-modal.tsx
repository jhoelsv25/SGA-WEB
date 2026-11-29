"use client";

import { PercentIcon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/modal";
import { PageState } from "@/components/common/page-state";
import { useUpdatePesosNotaMutation, useVariablesQuery } from "../../hooks";
import { PesosNotaForm } from "../forms/pesos-nota-form";
import type { PesosNotaPayload } from "../../types";

interface PesosNotaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PesosNotaModal({ open, onOpenChange }: PesosNotaModalProps) {
  // Consulta propia: el filtro de la pantalla puede ocultar alguno de los cuatro pesos.
  const { data, isLoading, isError, error, refetch } = useVariablesQuery("aula_virtual");
  const guardar = useUpdatePesosNotaMutation();

  const handleSubmit = async (payload: PesosNotaPayload) => {
    try {
      await guardar.mutateAsync(payload);
      onOpenChange(false);
    } catch {
      // El aviso lo muestra el hook y la ventana queda abierta para corregir.
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Pesos de la nota"
      description="Los cuatro pesos se guardan juntos y deben sumar 100 %."
      icon={PercentIcon}
      size="md"
    >
      <PageState isLoading={isLoading} isError={isError} error={error} onRetry={() => refetch()}>
        {open && data && (
          <PesosNotaForm
            variables={data}
            onSubmit={handleSubmit}
            isLoading={guardar.isPending}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </PageState>
    </Modal>
  );
}

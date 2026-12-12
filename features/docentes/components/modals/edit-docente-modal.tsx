"use client";

import { Edit02Icon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/modal";
import { useUpdateDocenteMutation } from "../../hooks/use-docentes";
import type { EditDocenteFormValues } from "../../schemas/docentes.schema";
import type { Docente } from "../../types/docentes.types";
import { EditDocenteForm } from "../forms/edit-docente-form";

interface EditDocenteModalProps {
  docente: Docente | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  puedeEditarLaboral?: boolean;
}

export function EditDocenteModal({
  docente,
  open,
  onOpenChange,
  puedeEditarLaboral = true,
}: EditDocenteModalProps) {
  const updateMutation = useUpdateDocenteMutation();

  if (!docente) return null;

  const handleSubmit = async (values: EditDocenteFormValues) => {
    try {
      await updateMutation.mutateAsync({
        id: docente.id,
        input: {
          especialidad: values.especialidad?.trim() ?? "",
          tituloProfesional: values.tituloProfesional?.trim() ?? "",
          colegiosAnteriores: values.colegiosAnteriores?.trim() ?? "",
          firmaUrl: values.firmaUrl?.trim() ?? "",
          celular: values.celular?.trim() ?? "",
          telefono: values.telefono?.trim() ?? "",
          correo: values.correo?.trim() ?? "",
          fechaNacimiento: values.fechaNacimiento?.trim() ?? "",
          direccion: values.direccion?.trim() ?? "",
          distrito: values.distrito?.trim() ?? "",
          fotoUrl: values.fotoUrl?.trim() ?? "",
          ...(puedeEditarLaboral
            ? {
                tipoContrato: values.tipoContrato,
                jornadaHoras: values.jornadaHoras,
                fechaIngreso: values.fechaIngreso?.trim() || undefined,
                estado: values.estado,
              }
            : {}),
        },
      });
      onOpenChange(false);
    } catch {
      // Error manejado en mutation toast
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Editar Ficha Docente"
      description="Actualiza datos personales, experiencia previa, especialidad y datos laborales del docente."
      icon={Edit02Icon}
      size="2xl"
    >
      <EditDocenteForm
        docente={docente}
        onSubmit={handleSubmit}
        isLoading={updateMutation.isPending}
        puedeEditarLaboral={puedeEditarLaboral}
        onCancel={() => onOpenChange(false)}
      />
    </Modal>
  );
}

"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SignatureIcon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiClient, handleApiError } from "@/lib/api-client";
import { toast } from "@/lib/toast";
import { sesionesKeys } from "../hooks";
import type { Sesion } from "../types";

const RUTA = "/sesiones-clase";

/** RF-011 V6: si el rol activo está habilitado para firmar por el docente. */
export function useContingenciaDisponible(): boolean {
  const { data } = useQuery({
    queryKey: [...sesionesKeys.all, "contingencia"],
    queryFn: async () => {
      try {
        const respuesta = await apiClient.get<{ habilitada: boolean }>(`${RUTA}/contingencia`);
        return respuesta.data;
      } catch (error) {
        handleApiError(error);
      }
    },
  });
  return data?.habilitada ?? false;
}

interface Firma {
  id: string;
  tipo: "ingreso" | "salida";
  tema?: string;
  motivo: string;
}

function Formulario({ sesion, onCerrar }: { sesion: Sesion; onCerrar: () => void }) {
  const queryClient = useQueryClient();
  const tipo = sesion.horaIngreso ? "salida" : "ingreso";
  const [tema, setTema] = React.useState(sesion.tema ?? "");
  const [motivo, setMotivo] = React.useState("");
  const firmar = useMutation({
    mutationFn: async ({ id, ...cuerpo }: Firma) => {
      try {
        const { data } = await apiClient.post<{ mensaje: string }>(
          `${RUTA}/${id}/contingencia`,
          cuerpo,
        );
        return data;
      } catch (error) {
        handleApiError(error, "No se pudo registrar la firma.");
      }
    },
    onSuccess: (respuesta) => {
      queryClient.invalidateQueries({ queryKey: sesionesKeys.all });
      toast.success(respuesta?.mensaje ?? "Firma registrada.");
      onCerrar();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const enviar = (evento: React.FormEvent) => {
    evento.preventDefault();
    if (!motivo.trim()) return;
    firmar.mutate({
      id: sesion.id,
      tipo,
      motivo,
      ...(tipo === "ingreso" && { tema }),
    });
  };

  return (
    <form onSubmit={enviar} className="space-y-4" noValidate>
      {tipo === "ingreso" && (
        <div className="space-y-1.5">
          <Label htmlFor="tema-contingencia">Tema de la sesión</Label>
          <Input
            id="tema-contingencia"
            maxLength={500}
            placeholder="Si se deja vacío, vale el título de la planificación"
            value={tema}
            onChange={(e) => setTema(e.target.value)}
          />
        </div>
      )}
      <div className="space-y-1.5">
        <Label htmlFor="motivo-contingencia">Motivo *</Label>
        <Textarea
          id="motivo-contingencia"
          rows={3}
          maxLength={500}
          placeholder="Ej. El kiosko del pabellón no enciende"
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
        />
      </div>
      <div className="flex justify-end gap-2.5 pt-2">
        <Button type="button" variant="outline" className="min-h-10" onClick={onCerrar}>
          Cancelar
        </Button>
        <Button type="submit" disabled={!motivo.trim() || firmar.isPending} className="min-h-10">
          {firmar.isPending && <Spinner className="size-4" />}
          Firmar {tipo}
        </Button>
      </div>
    </form>
  );
}

export function ModalContingencia({
  sesion,
  onOpenChange,
}: {
  sesion: Sesion | null;
  onOpenChange: (abierto: boolean) => void;
}) {
  return (
    <Modal
      open={Boolean(sesion)}
      onOpenChange={onOpenChange}
      title="Firmar por contingencia"
      description={
        sesion
          ? `${sesion.docenteNombre} · ${sesion.cursoNombre} · ${sesion.seccionNombre} · ${sesion.horaInicio}–${sesion.horaFin}. Se registra con la hora actual y queda en la bitácora.`
          : undefined
      }
      icon={SignatureIcon}
      size="md"
    >
      {sesion && (
        <Formulario key={sesion.id} sesion={sesion} onCerrar={() => onOpenChange(false)} />
      )}
    </Modal>
  );
}

"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiClient, handleApiError } from "@/lib/api-client";
import { sesionesKeys, useCorregirTema } from "../hooks";
import type { Sesion } from "../types";

const RUTA = "/sesiones-clase";

/** Si el rol activo corrige el tema de sesiones ya terminadas (variable `sesion.roles_edicion_tema_cerrado`). */
export function useEdicionTemaDisponible(): boolean {
  const { data } = useQuery({
    queryKey: [...sesionesKeys.all, "edicion-tema"],
    queryFn: async () => {
      try {
        const respuesta = await apiClient.get<{ habilitada: boolean }>(`${RUTA}/edicion-tema`);
        return respuesta.data;
      } catch (error) {
        handleApiError(error);
      }
    },
  });
  return data?.habilitada ?? false;
}

function Formulario({ sesion, onCerrar }: { sesion: Sesion; onCerrar: () => void }) {
  const [tema, setTema] = React.useState(sesion.tema ?? "");
  const corregir = useCorregirTema();

  const enviar = (evento: React.FormEvent) => {
    evento.preventDefault();
    if (!tema.trim()) return;
    corregir.mutate({ id: sesion.id, tema: tema.trim() }, { onSuccess: onCerrar });
  };

  return (
    <form onSubmit={enviar} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="tema-corregido">Tema de la sesión *</Label>
        <Input
          id="tema-corregido"
          maxLength={500}
          value={tema}
          onChange={(e) => setTema(e.target.value)}
        />
      </div>
      <div className="flex justify-end gap-2.5 pt-2">
        <Button type="button" variant="outline" className="min-h-10" onClick={onCerrar}>
          Cancelar
        </Button>
        <Button type="submit" disabled={!tema.trim() || corregir.isPending} className="min-h-10">
          {corregir.isPending && <Spinner className="size-4" />}
          Guardar tema
        </Button>
      </div>
    </form>
  );
}

/** Corrección del tema por un rol autorizado, aunque la sesión ya haya terminado. */
export function ModalCorregirTema({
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
      title="Corregir tema"
      description={
        sesion
          ? `${sesion.docenteNombre} · ${sesion.cursoNombre} · ${sesion.seccionNombre} · ${sesion.horaInicio}–${sesion.horaFin}. El cambio queda en la bitácora.`
          : undefined
      }
      icon={PencilEdit02Icon}
      size="md"
    >
      {sesion && (
        <Formulario key={sesion.id} sesion={sesion} onCerrar={() => onOpenChange(false)} />
      )}
    </Modal>
  );
}

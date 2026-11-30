"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Upload01Icon } from "@hugeicons/core-free-icons";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { usePublicarMaterial, useReemplazarMaterial } from "../../hooks";
import { TIPOS_MATERIAL } from "../../consts";
import type { AdjuntoMaterial, Material } from "../../types";
import { AdjuntosMaterialInput } from "./adjuntos-material-input";

export interface PublicarMaterialFormProps {
  material: Material;
  tamanoMaximoMb: number;
  onCancel: () => void;
  onSuccess?: () => void;
}

export function PublicarMaterialForm({
  material,
  tamanoMaximoMb,
  onCancel,
  onSuccess,
}: PublicarMaterialFormProps) {
  const adjuntosIniciales: AdjuntoMaterial[] = React.useMemo(() => {
    if (Array.isArray(material.adjuntos) && material.adjuntos.length > 0) {
      return material.adjuntos;
    }
    if (material.url) {
      return [
        {
          tipo: /^https?:\/\//i.test(material.url) ? "enlace" : "archivo",
          url: material.url,
          nombre: material.archivoNombre,
        },
      ];
    }
    return [];
  }, [material.adjuntos, material.url, material.archivoNombre]);

  const yaPublicado = Boolean(material.publicadoEn);
  const [conservados, setConservados] = React.useState<AdjuntoMaterial[]>(
    yaPublicado ? adjuntosIniciales : [],
  );
  const [enlaces, setEnlaces] = React.useState<string[]>([]);
  const [archivos, setArchivos] = React.useState<File[]>([]);
  const [error, setError] = React.useState<string | null>(null);

  const publicar = usePublicarMaterial();
  const reemplazar = useReemplazarMaterial();
  const mutacion = yaPublicado ? reemplazar : publicar;
  const tipoInfo = TIPOS_MATERIAL.find((t) => t.value === material.tipo);

  const enviar = (event: React.FormEvent) => {
    event.preventDefault();
    if (conservados.length + archivos.length + enlaces.length === 0) {
      setError("Adjunta al menos un archivo o agrega un enlace web.");
      return;
    }

    mutacion.mutate(
      {
        id: material.id,
        archivos,
        enlaces,
        ...(yaPublicado ? { adjuntosConservados: conservados } : {}),
      },
      {
        onSuccess: () => {
          onSuccess?.();
        },
        onError: (err) => {
          setError(err.message);
        },
      },
    );
  };

  return (
    <form onSubmit={enviar} className="space-y-4" noValidate>
      <AdjuntosMaterialInput
        tipo={material.tipo}
        tamanoMaximoMb={tamanoMaximoMb}
        archivos={archivos}
        enlaces={enlaces}
        conservados={conservados}
        accept={tipoInfo?.accept}
        disabled={mutacion.isPending}
        onArchivosChange={setArchivos}
        onEnlacesChange={setEnlaces}
        onConservadosChange={yaPublicado ? setConservados : undefined}
        onError={setError}
      />

      {error && <p className="text-destructive text-xs font-medium">{error}</p>}

      <div className="flex justify-end gap-2.5 pt-3">
        <Button type="button" variant="outline" className="min-h-10 gap-2" onClick={onCancel}>
          <HugeiconsIcon icon={Cancel01Icon} size={16} />
          <span>Cancelar</span>
        </Button>
        <Button type="submit" disabled={mutacion.isPending} className="min-h-10 gap-2">
          {mutacion.isPending ? (
            <Spinner className="size-4" />
          ) : (
            <HugeiconsIcon icon={Upload01Icon} size={16} />
          )}
          <span>{yaPublicado ? "Guardar cambios" : "Publicar material"}</span>
        </Button>
      </div>
    </form>
  );
}

"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Upload01Icon } from "@hugeicons/core-free-icons";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SelectOption } from "@/components/common/select";
import { usePublicarExtra } from "../../hooks";
import { TIPOS_MATERIAL } from "../../consts";
import type { TipoMaterial } from "../../types";
import { AdjuntosMaterialInput } from "./adjuntos-material-input";

export interface PublicarExtraFormProps {
  unidadId: string;
  tamanoMaximoMb: number;
  onCancel: () => void;
  onSuccess?: () => void;
}

export function PublicarExtraForm({
  unidadId,
  tamanoMaximoMb,
  onCancel,
  onSuccess,
}: PublicarExtraFormProps) {
  const [titulo, setTitulo] = React.useState("");
  const [descripcion, setDescripcion] = React.useState("");
  const [tipo, setTipo] = React.useState<TipoMaterial>("documento");
  const [enlaces, setEnlaces] = React.useState<string[]>([]);
  const [archivos, setArchivos] = React.useState<File[]>([]);
  const [error, setError] = React.useState<string | null>(null);

  const publicarExtra = usePublicarExtra();
  const tipoInfo = TIPOS_MATERIAL.find((t) => t.value === tipo);

  const enviar = (event: React.FormEvent) => {
    event.preventDefault();
    if (!titulo.trim()) {
      setError("Ingrese el título del material.");
      return;
    }
    if (archivos.length + enlaces.length === 0) {
      setError("Adjunta al menos un archivo o agrega un enlace web.");
      return;
    }
    publicarExtra.mutate(
      {
        unidadId,
        titulo: titulo.trim(),
        descripcion: descripcion.trim() || undefined,
        tipo,
        archivos,
        enlaces,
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
      <div className="space-y-1.5">
        <Label htmlFor="extra-titulo" className="text-sm font-medium">
          Título *
        </Label>
        <Input
          id="extra-titulo"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Ej. Lectura de reforzamiento sobre ecuaciones"
          maxLength={150}
          disabled={publicarExtra.isPending}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="extra-descripcion" className="text-sm font-medium">
          Descripción (opcional)
        </Label>
        <Textarea
          id="extra-descripcion"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Describe brevemente de qué trata este material de apoyo..."
          maxLength={1000}
          disabled={publicarExtra.isPending}
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-sm font-medium">Tipo principal *</Label>
        <SelectOption
          options={TIPOS_MATERIAL.map((t) => ({ value: t.value, label: t.label }))}
          value={tipo}
          onSelect={(v) => {
            setTipo(v as TipoMaterial);
            setError(null);
          }}
          disabled={publicarExtra.isPending}
        />
      </div>

      <AdjuntosMaterialInput
        tipo={tipo}
        tamanoMaximoMb={tamanoMaximoMb}
        archivos={archivos}
        enlaces={enlaces}
        accept={tipoInfo?.accept}
        disabled={publicarExtra.isPending}
        onArchivosChange={setArchivos}
        onEnlacesChange={setEnlaces}
        onError={setError}
      />

      {error && <p className="text-destructive text-xs font-medium">{error}</p>}

      <div className="flex justify-end gap-2.5 pt-3">
        <Button type="button" variant="outline" className="min-h-10 gap-2" onClick={onCancel}>
          <HugeiconsIcon icon={Cancel01Icon} size={16} />
          <span>Cancelar</span>
        </Button>
        <Button type="submit" disabled={publicarExtra.isPending} className="min-h-10 gap-2">
          {publicarExtra.isPending ? (
            <Spinner className="size-4" />
          ) : (
            <HugeiconsIcon icon={Upload01Icon} size={16} />
          )}
          <span>Publicar material</span>
        </Button>
      </div>
    </form>
  );
}

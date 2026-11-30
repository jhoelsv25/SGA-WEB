"use client";

import * as React from "react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ErrorState } from "@/components/common/page-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const PAUSA_MS = 300;
const MINIMO = 2;

/** Cuadro de búsqueda del padrón: consulta cuando se deja de escribir. */
export function BuscadorFicha({
  etiqueta,
  children,
}: {
  etiqueta: string;
  /** Resultados de lo buscado. */
  children: (texto: string) => React.ReactNode;
}) {
  const [texto, setTexto] = React.useState("");
  const [buscado, setBuscado] = React.useState("");
  React.useEffect(() => {
    const t = setTimeout(() => setBuscado(texto.trim()), PAUSA_MS);
    return () => clearTimeout(t);
  }, [texto]);
  return (
    <div className="space-y-3">
      <div className="relative">
        <HugeiconsIcon
          icon={Search01Icon}
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <Input
          aria-label={etiqueta}
          placeholder={etiqueta}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          className="pl-9"
          autoFocus
        />
      </div>
      {buscado.length >= MINIMO ? (
        children(buscado)
      ) : (
        <p className="text-muted-foreground text-xs">Escriba al menos {MINIMO} letras o números.</p>
      )}
    </div>
  );
}

export interface FichaEncontrada {
  id: string;
  nombre: string;
  detalle: string;
  vinculado: boolean;
}

export function ResultadosFicha({
  fichas,
  buscando,
  error,
  onElegir,
}: {
  fichas: FichaEncontrada[];
  buscando: boolean;
  error: unknown;
  onElegir: (id: string) => void;
}) {
  if (error) return <ErrorState error={error} title="No se pudo buscar" />;
  if (buscando) return <p className="text-muted-foreground text-sm">Buscando…</p>;
  if (fichas.length === 0) {
    return <p className="text-muted-foreground text-sm">No se encontró a nadie con ese dato.</p>;
  }
  return (
    <ul className="divide-border/60 border-border/60 max-h-72 divide-y overflow-y-auto rounded-xl border">
      {fichas.map((x) => (
        <li key={x.id} className="flex items-center justify-between gap-3 px-3 py-2">
          <div className="min-w-0">
            <p className="text-foreground truncate text-sm font-medium">{x.nombre}</p>
            <p className="text-muted-foreground truncate text-xs">{x.detalle}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={x.vinculado}
            onClick={() => onElegir(x.id)}
          >
            {x.vinculado ? "Ya vinculado" : "Elegir"}
          </Button>
        </li>
      ))}
    </ul>
  );
}

"use client";

import * as React from "react";
import {
  LeftToRightListBulletIcon,
  LeftToRightListNumberIcon,
  Redo02Icon,
  TextBoldIcon,
  TextItalicIcon,
  TextUnderlineIcon,
  Undo02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { listaEnCampo } from "../utils/formato-dom";
import { aplicarMarca, ORDENES } from "./hoja/texto-rico";

export interface Historial {
  deshacer: () => void;
  rehacer: () => void;
  puedeDeshacer: boolean;
  puedeRehacer: boolean;
}

interface Estado {
  lista: boolean;
  b: boolean;
  i: boolean;
  u: boolean;
}

const campoActivo = () => {
  const el = document.activeElement;
  return el instanceof HTMLElement && el.isContentEditable && el.dataset.rico ? el : null;
};

function useEstadoDelCampo(): Estado | null {
  const [estado, setEstado] = React.useState<Estado | null>(null);
  React.useEffect(() => {
    let pendiente = 0;
    const mirar = () => {
      cancelAnimationFrame(pendiente);
      pendiente = requestAnimationFrame(() => {
        const el = campoActivo();
        setEstado(
          el && {
            lista: el.dataset.rico === "bloque",
            b: document.queryCommandState(ORDENES.b),
            i: document.queryCommandState(ORDENES.i),
            u: document.queryCommandState(ORDENES.u),
          },
        );
      });
    };
    const eventos = ["selectionchange", "focusin", "focusout", "input", "keyup"] as const;
    eventos.forEach((e) => document.addEventListener(e, mirar));
    return () => {
      cancelAnimationFrame(pendiente);
      eventos.forEach((e) => document.removeEventListener(e, mirar));
    };
  }, []);
  return estado;
}

function Boton({
  etiqueta,
  atajo,
  icono,
  activo,
  disabled,
  onClick,
}: {
  etiqueta: string;
  atajo?: string;
  icono: typeof TextBoldIcon;
  activo?: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  const titulo = atajo ? `${etiqueta} (Ctrl+${atajo})` : etiqueta;
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      title={titulo}
      aria-label={titulo}
      aria-pressed={activo}
      disabled={disabled}
      className={cn("size-8 rounded-lg", activo && "bg-primary/10 text-primary")}
      // Sin esto el clic quitaría el foco y la selección del campo
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      <HugeiconsIcon icon={icono} className="size-4" />
    </Button>
  );
}

/** Herramientas del texto: actúan sobre el campo de la hoja donde está el cursor. */
export function BarraFormato({ historial }: { historial: Historial }) {
  const estado = useEstadoDelCampo();
  const lista = (tipo: "vinetas" | "numeros") => {
    const el = campoActivo();
    if (el) listaEnCampo(el, tipo);
  };
  return (
    <div role="toolbar" aria-label="Formato del texto" className="flex items-center gap-0.5">
      <Boton
        etiqueta="Deshacer"
        atajo="Z"
        icono={Undo02Icon}
        disabled={!historial.puedeDeshacer}
        onClick={historial.deshacer}
      />
      <Boton
        etiqueta="Rehacer"
        atajo="Y"
        icono={Redo02Icon}
        disabled={!historial.puedeRehacer}
        onClick={historial.rehacer}
      />
      <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-5" />
      <Boton
        etiqueta="Negrita"
        atajo="B"
        icono={TextBoldIcon}
        activo={estado?.b ?? false}
        disabled={!estado}
        onClick={() => aplicarMarca("b")}
      />
      <Boton
        etiqueta="Cursiva"
        atajo="I"
        icono={TextItalicIcon}
        activo={estado?.i ?? false}
        disabled={!estado}
        onClick={() => aplicarMarca("i")}
      />
      <Boton
        etiqueta="Subrayado"
        atajo="U"
        icono={TextUnderlineIcon}
        activo={estado?.u ?? false}
        disabled={!estado}
        onClick={() => aplicarMarca("u")}
      />
      <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-5" />
      <Boton
        etiqueta="Lista con viñetas"
        icono={LeftToRightListBulletIcon}
        disabled={!estado?.lista}
        onClick={() => lista("vinetas")}
      />
      <Boton
        etiqueta="Lista numerada"
        icono={LeftToRightListNumberIcon}
        disabled={!estado?.lista}
        onClick={() => lista("numeros")}
      />
    </div>
  );
}

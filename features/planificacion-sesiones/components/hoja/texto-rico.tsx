"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  aCaracteres,
  deCaracteres,
  escribir,
  leer,
  separarVinetas,
  type Linea,
} from "../../utils/formato";
import {
  insertar,
  leerCampo,
  leerPortapapeles,
  pintar,
  ponerCursor,
  saltoDeLinea,
  seleccionDe,
} from "../../utils/formato-dom";
import { CAMPO } from "./estilo-campo";

export const ORDENES = { b: "bold", i: "italic", u: "underline" } as const;

/** Negrita, cursiva o subrayado en lo seleccionado, o en lo que se escriba a continuación. */
export function aplicarMarca(marca: keyof typeof ORDENES) {
  // `execCommand` es la única vía del navegador que también vale con el cursor sin selección
  document.execCommand("styleWithCSS", false, "false");
  document.execCommand(ORDENES[marca]);
}

const enUnaLinea = (texto: string) => texto.replace(/\n/g, " ");

/**
 * Campo de la hoja con formato básico (negrita, cursiva, subrayado y, si admite varias líneas,
 * listas). El valor es texto con marcas, nunca HTML.
 */
export function TextoRico({
  valor,
  onCambio,
  etiqueta,
  placeholder,
  disabled,
  unaLinea,
  className,
  onKeyDown,
  onVarios,
  ref,
}: {
  valor: string;
  onCambio: (v: string) => void;
  etiqueta: string;
  placeholder?: string;
  disabled?: boolean;
  /** Elemento de una lista: sin saltos de línea. */
  unaLinea?: boolean;
  className?: string;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
  /** Al pegar varios elementos en un campo de una línea: todos, ya unidos a lo escrito. */
  onVarios?: (textos: string[]) => void;
  ref?: React.Ref<HTMLDivElement>;
}) {
  const interno = React.useRef<HTMLDivElement | null>(null);
  React.useImperativeHandle(ref, () => interno.current as HTMLDivElement);
  // Lo que el campo ya muestra: repintar mientras se escribe movería el cursor
  const pintado = React.useRef<string | null>(null);
  React.useLayoutEffect(() => {
    const el = interno.current;
    if (!el || pintado.current === valor) return;
    pintar(el, valor);
    pintado.current = valor;
    // Cambió desde fuera (deshacer, rehacer, asistente): se sigue escribiendo al final
    if (document.activeElement === el) ponerCursor(el);
  }, [valor]);

  const avisar = (el: HTMLElement) => {
    const escrito = leerCampo(el);
    const texto = unaLinea ? enUnaLinea(escrito) : escrito;
    pintado.current = texto;
    onCambio(texto);
  };

  const pegar = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const el = e.currentTarget;
    const lineas: Linea[] = leerPortapapeles(e.clipboardData);
    if (!unaLinea) {
      insertar(el, lineas);
      avisar(el);
      return;
    }
    const partes = separarVinetas(escribir(lineas));
    if (onVarios && partes.length > 1) {
      const [desde, hasta] = seleccionDe(el);
      const actual = aCaracteres(leer(leerCampo(el)));
      const unido = (antes: typeof actual, texto: string, despues: typeof actual) =>
        escribir(deCaracteres([...antes, ...aCaracteres(leer(texto)), ...despues]));
      onVarios([
        unido(actual.slice(0, desde), partes[0], []),
        ...partes.slice(1, -1),
        unido([], partes[partes.length - 1], actual.slice(hasta)),
      ]);
      return;
    }
    insertar(el, leer(enUnaLinea(escribir(lineas))));
    avisar(el);
  };

  return (
    <div
      ref={interno}
      role="textbox"
      tabIndex={disabled ? -1 : 0}
      aria-label={etiqueta}
      aria-multiline={!unaLinea}
      aria-disabled={disabled}
      aria-placeholder={placeholder}
      contentEditable={!disabled}
      suppressContentEditableWarning
      data-rico={unaLinea ? "linea" : "bloque"}
      data-placeholder={placeholder}
      data-vacio={valor === "" || undefined}
      className={cn(
        CAMPO,
        "block min-h-[1.2em] cursor-text break-words whitespace-pre-wrap",
        "data-[vacio]:before:pointer-events-none data-[vacio]:before:float-left data-[vacio]:before:h-0 data-[vacio]:before:w-full data-[vacio]:before:text-(--hoja-tenue) data-[vacio]:before:italic data-[vacio]:before:content-[attr(data-placeholder)]",
        disabled && "cursor-default hover:bg-transparent",
        className,
      )}
      onInput={(e) => avisar(e.currentTarget)}
      onPaste={pegar}
      // Soltar texto arrastrado metería etiquetas ajenas en la hoja
      onDrop={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (disabled || e.nativeEvent.isComposing) return;
        const tecla = e.key.toLowerCase();
        if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && tecla in ORDENES) {
          e.preventDefault();
          aplicarMarca(tecla as keyof typeof ORDENES);
          return;
        }
        if (e.key === "Enter") {
          e.preventDefault();
          if (!unaLinea) {
            saltoDeLinea(e.currentTarget);
            avisar(e.currentTarget);
            return;
          }
        }
        onKeyDown?.(e);
      }}
    />
  );
}

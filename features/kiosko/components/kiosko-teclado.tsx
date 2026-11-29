"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface KioskoTecladoProps {
  onPulsarNumero: (digito: string) => void;
  onBorrarTodo: () => void;
  onBorrarUltimo: () => void;
  onEnviar: () => void;
  deshabilitado?: boolean;
  puedeEnviar: boolean;
  textoBoton?: string;
  /** Ofrece letras y signos para escribir la verificación (RF-010 V9). */
  conLetras?: boolean;
  /** Abre el teclado en letras; el PIN se escribe con números. */
  letrasAlInicio?: boolean;
}

const LETRAS_Y_SIGNOS = [..."ABCDEFGHIJKLMNÑOPQRSTUVWXYZ", ".", "-", "*"];

const TECLA =
  "border-border/80 bg-muted/70 text-foreground hover:bg-muted active:bg-primary active:text-primary-foreground focus-visible:ring-primary/40 flex items-center justify-center rounded-2xl border font-black shadow-2xs transition-all outline-none select-none focus-visible:ring-2 active:scale-95 disabled:pointer-events-none disabled:opacity-50";

export function KioskoTeclado({
  onPulsarNumero,
  onBorrarTodo,
  onBorrarUltimo,
  onEnviar,
  deshabilitado = false,
  puedeEnviar,
  textoBoton = "Continuar Marcación",
  conLetras = false,
  letrasAlInicio = false,
}: KioskoTecladoProps) {
  const [enLetras, setEnLetras] = React.useState(letrasAlInicio);
  const letras = conLetras && enLetras;

  return (
    <div className="space-y-4">
      {letras && (
        <div
          className="grid grid-cols-6 gap-1.5 sm:grid-cols-8"
          role="group"
          aria-label="Teclado de letras"
        >
          {LETRAS_Y_SIGNOS.map((letra) => (
            <button
              key={letra}
              type="button"
              disabled={deshabilitado}
              onClick={() => onPulsarNumero(letra)}
              className={`${TECLA} h-12 text-lg`}
            >
              {letra}
            </button>
          ))}
          <button
            type="button"
            disabled={deshabilitado}
            onClick={onBorrarUltimo}
            aria-label="Borrar último carácter"
            className={`${TECLA} col-span-2 h-12 text-lg`}
          >
            ⌫
          </button>
        </div>
      )}

      {/* Matriz del teclado numérico con teclas de mínimo 64 px */}
      <div
        hidden={letras}
        className={cn(
          letras ? "hidden" : "grid grid-cols-3 gap-3",
          conLetras && "gap-2 [&>button]:h-12 [&>button]:min-h-12",
        )}
        role="group"
        aria-label="Teclado numérico táctil"
      >
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <button
            key={num}
            type="button"
            disabled={deshabilitado}
            onClick={() => onPulsarNumero(num.toString())}
            className="border-border/80 bg-muted/70 text-foreground hover:bg-muted active:bg-primary active:text-primary-foreground focus-visible:ring-primary/40 flex h-16 min-h-16 items-center justify-center rounded-2xl border text-2xl font-black shadow-2xs transition-all outline-none select-none focus-visible:ring-2 active:scale-95 disabled:pointer-events-none disabled:opacity-50"
          >
            {num}
          </button>
        ))}

        {/* Tecla BORRAR */}
        <button
          type="button"
          disabled={deshabilitado}
          onClick={onBorrarTodo}
          aria-label="Borrar código ingresado"
          className="border-destructive/20 bg-destructive/10 text-destructive hover:bg-destructive/20 active:bg-destructive/30 focus-visible:ring-destructive/40 flex h-16 min-h-16 items-center justify-center rounded-2xl border text-xs font-black tracking-wider transition-all outline-none select-none focus-visible:ring-2 active:scale-95 disabled:pointer-events-none disabled:opacity-50"
        >
          BORRAR
        </button>

        {/* Tecla 0 */}
        <button
          type="button"
          disabled={deshabilitado}
          onClick={() => onPulsarNumero("0")}
          className="border-border/80 bg-muted/70 text-foreground hover:bg-muted active:bg-primary active:text-primary-foreground focus-visible:ring-primary/40 flex h-16 min-h-16 items-center justify-center rounded-2xl border text-2xl font-black shadow-2xs transition-all outline-none select-none focus-visible:ring-2 active:scale-95 disabled:pointer-events-none disabled:opacity-50"
        >
          0
        </button>

        {/* Tecla retroceso ⌫ */}
        <button
          type="button"
          disabled={deshabilitado}
          onClick={onBorrarUltimo}
          aria-label="Borrar último dígito"
          className="border-border/80 bg-muted/70 text-foreground hover:bg-muted active:bg-primary active:text-primary-foreground focus-visible:ring-primary/40 flex h-16 min-h-16 items-center justify-center rounded-2xl border text-xl font-black shadow-2xs transition-all outline-none select-none focus-visible:ring-2 active:scale-95 disabled:pointer-events-none disabled:opacity-50"
        >
          ⌫
        </button>
      </div>

      {/* Botón de envío manual (para teclado táctil o si no se auto-envió) */}
      <div className="flex gap-3">
        {conLetras && (
          <Button
            type="button"
            variant="outline"
            disabled={deshabilitado}
            onClick={() => setEnLetras((v) => !v)}
            aria-label={enLetras ? "Escribir números" : "Escribir letras"}
            className="h-14 rounded-2xl px-6 text-base font-black"
          >
            {enLetras ? "123" : "ABC"}
          </Button>
        )}
        <Button
          type="button"
          variant="default"
          size="lg"
          disabled={!puedeEnviar || deshabilitado}
          onClick={onEnviar}
          className="h-14 flex-1 gap-2 rounded-2xl text-sm font-bold shadow-md"
        >
          <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-5" aria-hidden="true" />
          <span>{textoBoton}</span>
        </Button>
      </div>
    </div>
  );
}

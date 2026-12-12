"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { DetalleImportacion, DiaImportado, EmpleadoImportado } from "../types";

const LETRA_DIA = ["", "L", "M", "M", "J", "V", "S", "D"];

/** Rojo: llegó tarde (desde 1 minuto). Verde: puntual o antes. Ámbar: marca incompleta. */
const COLOR_ESTADO: Record<DiaImportado["estado"], string> = {
  tardanza: "bg-red-500/15 text-red-700 ring-1 ring-red-500/40 dark:text-red-300",
  puntual: "bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300",
  sin_entrada: "bg-amber-500/15 text-amber-700 ring-1 ring-amber-500/40 dark:text-amber-300",
  sin_referencia: "bg-muted text-foreground ring-1 ring-border",
  sin_marcas: "",
};

export function textoDescuento(empleado: EmpleadoImportado): string {
  const { diasDescuento, tardanzasSueltas, minutosSueltas } = empleado.totales;
  const partes: string[] = [];
  if (diasDescuento > 0) partes.push(`${diasDescuento} ${diasDescuento === 1 ? "día" : "días"}`);
  if (tardanzasSueltas > 0 && minutosSueltas > 0) partes.push(`${minutosSueltas} min`);
  return partes.length > 0 ? partes.join(" + ") : "—";
}

function Celda({
  dia,
  editable,
  onClick,
}: {
  dia: DiaImportado;
  editable: boolean;
  onClick: () => void;
}) {
  const sinMarcas = dia.marcas.length === 0;
  const ayuda = sinMarcas
    ? "Sin marcas"
    : `Marcas: ${dia.marcas.join(" · ")}${dia.entradaEsperada ? ` — debía entrar a las ${dia.entradaEsperada}` : ""}${dia.minutosTardanza > 0 ? ` — ${dia.minutosTardanza} min tarde` : ""}`;
  return (
    <td className={cn("p-0.5 text-center align-middle", dia.noLaborable && "bg-muted/40")}>
      <button
        type="button"
        title={ayuda}
        disabled={!editable}
        onClick={onClick}
        className={cn(
          "flex h-11 w-[3.4rem] flex-col items-center justify-center rounded-md text-[11px] leading-tight font-medium tabular-nums transition",
          COLOR_ESTADO[dia.estado],
          editable && "hover:brightness-95 focus-visible:ring-2",
          sinMarcas && editable && "text-muted-foreground/50 hover:bg-muted",
        )}
      >
        {sinMarcas ? (
          "·"
        ) : (
          <>
            <span>{dia.entrada ?? "—"}</span>
            <span className="opacity-70">{dia.salida ?? "—"}</span>
          </>
        )}
      </button>
    </td>
  );
}

/**
 * El mes completo en una sola pantalla, como el Excel pero legible: personas en filas, días en columnas
 * (entrada arriba, salida abajo) y, al final de cada fila, tardanzas, minutos y descuento.
 */
export function GrillaMes({
  detalle,
  editable,
  onEditarDia,
  onVincular,
}: {
  detalle: DetalleImportacion;
  editable: boolean;
  onEditarDia: (empleado: EmpleadoImportado, dia: DiaImportado) => void;
  onVincular: (empleado: EmpleadoImportado) => void;
}) {
  // Todos los del archivo, en el orden del Excel: vinculados, sin vincular e ignorados.
  const personal = detalle.empleados;
  return (
    <div className="border-border/70 bg-card max-h-[70vh] overflow-auto rounded-2xl border">
      <table className="border-separate border-spacing-0 text-sm">
        <thead>
          <tr>
            <th className="bg-card border-border/70 sticky top-0 left-0 z-30 min-w-56 border-r border-b px-3 py-2 text-left">
              Personal ({personal.length})
            </th>
            {detalle.fechas.map((f) => (
              <th
                key={f.fecha}
                className={cn(
                  "bg-card border-border/70 sticky top-0 z-20 border-b px-0.5 py-1 text-center text-xs font-semibold",
                  f.noLaborable && "bg-muted text-muted-foreground",
                )}
              >
                <div>{Number(f.fecha.slice(8))}</div>
                <div className="text-muted-foreground text-[10px] font-normal">
                  {LETRA_DIA[f.diaSemana]}
                </div>
              </th>
            ))}
            {["Tardanzas", "Minutos", "Descuento"].map((titulo) => (
              <th
                key={titulo}
                className="bg-card border-border/70 sticky top-0 z-20 border-b border-l px-3 py-2 text-center text-xs font-semibold whitespace-nowrap first:border-l-0"
              >
                {titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {personal.map((empleado) => (
            <tr key={empleado.codigo} className={cn("group", empleado.ignorado && "opacity-70")}>
              <th className="bg-card group-hover:bg-muted border-border/70 sticky left-0 z-10 min-w-56 border-r border-b px-3 py-1.5 text-left font-normal">
                {empleado.persona && !empleado.ignorado ? (
                  <div>
                    <p className="leading-tight font-semibold">{empleado.persona.nombre}</p>
                    <p className="text-muted-foreground text-xs">
                      Código {empleado.codigo} ·{" "}
                      {empleado.persona.tipo === "docentes" ? "Docente" : "Administrativo"}
                    </p>
                  </div>
                ) : empleado.ignorado ? (
                  <button
                    type="button"
                    disabled={!editable}
                    onClick={() => onVincular(empleado)}
                    className="text-left"
                  >
                    <p className="text-muted-foreground leading-tight font-semibold">
                      {empleado.nombreReloj || "Sin nombre"}
                      <span className="bg-muted ml-2 rounded px-1.5 py-0.5 text-[10px] font-medium uppercase">
                        Ignorado
                      </span>
                    </p>
                    <p className="text-muted-foreground text-xs">
                      Código {empleado.codigo}
                      {editable && " · clic para vincular"}
                    </p>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!editable}
                    onClick={() => onVincular(empleado)}
                    className="text-left"
                  >
                    <p className="leading-tight font-semibold text-amber-700 dark:text-amber-300">
                      {empleado.nombreReloj || "Sin nombre"} · sin vincular
                    </p>
                    <p className="text-muted-foreground text-xs">
                      Código {empleado.codigo}
                      {editable && " · clic para vincular"}
                    </p>
                  </button>
                )}
              </th>
              {empleado.dias.map((dia) => (
                <Celda
                  key={dia.fecha}
                  dia={dia}
                  editable={editable}
                  onClick={() => onEditarDia(empleado, dia)}
                />
              ))}
              {empleado.persona && !empleado.ignorado ? (
                <>
                  <td className="border-border/70 border-b border-l px-3 text-center font-semibold tabular-nums">
                    <span
                      className={cn(
                        empleado.totales.tardanzas > 0 && "text-red-600 dark:text-red-400",
                      )}
                    >
                      {empleado.totales.tardanzas}
                    </span>
                  </td>
                  <td className="border-border/70 border-b px-3 text-center tabular-nums">
                    {empleado.totales.minutosTotales}
                  </td>
                  <td className="border-border/70 border-b px-3 text-center font-semibold whitespace-nowrap tabular-nums">
                    {textoDescuento(empleado)}
                  </td>
                </>
              ) : (
                <td
                  colSpan={3}
                  className="border-border/70 text-muted-foreground border-b border-l px-3 text-center text-xs"
                >
                  {empleado.ignorado ? "No se calcula (ignorado)" : "Sin vincular"}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

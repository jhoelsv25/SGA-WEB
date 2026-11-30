/**
 * Campos que se escriben directamente sobre la hoja: sin caja propia, con el mismo tipo de letra
 * del documento, y un sombreado suave al pasar o escribir (como los campos de un formulario Word).
 */
export const CAMPO =
  "w-full min-w-0 resize-none rounded-[2px] bg-transparent p-0 text-inherit [font:inherit] outline-none placeholder:text-(--hoja-tenue) placeholder:italic hover:bg-(--hoja-campo) focus-visible:bg-(--hoja-campo) focus-visible:ring-2 focus-visible:ring-(--hoja-accion)/60 disabled:cursor-default disabled:bg-transparent";

/** RF-010 V9: el personal marca con un código de 3 o 4 cifras y su verificación. */
export function esCodigoDeMarcado(codigo: string): boolean {
  return /^\d{3,4}$/.test(codigo.trim());
}

/** «ROJAS VEGA, LUIS ALBERTO» → «Luis Alberto Rojas Vega», para decirlo completo. */
export function nombreCompletoParaVoz(nombreCompleto: string): string {
  const [apellidos, nombres] = nombreCompleto.split(",").map((parte) => parte.trim());
  return (nombres ? `${nombres} ${apellidos}` : apellidos)
    .toLocaleLowerCase("es-PE")
    .replace(
      /(^|\s)(\S)/g,
      (_, espacio: string, letra: string) => espacio + letra.toLocaleUpperCase("es-PE"),
    );
}

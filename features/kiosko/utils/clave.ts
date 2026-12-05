/** RF-010 V9: el personal marca con un código de 3 o 4 cifras y su verificación. */
export function esCodigoDeMarcado(codigo: string): boolean {
  return /^\d{3,4}$/.test(codigo.trim());
}

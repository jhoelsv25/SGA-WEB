/** Fechas «AAAA-MM-DD» sin horas, para no correr el día por la zona horaria. */
export const claveDeFecha = (d: Date) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");

const aFecha = (fecha: string) => {
  const [a, m, d] = fecha.slice(0, 10).split("-").map(Number);
  return new Date(a, m - 1, d);
};

export function sumarDias(fecha: string, dias: number): string {
  const d = aFecha(fecha);
  d.setDate(d.getDate() + dias);
  return claveDeFecha(d);
}

export const lunesDe = (fecha: string) => sumarDias(fecha, -((aFecha(fecha).getDay() + 6) % 7));

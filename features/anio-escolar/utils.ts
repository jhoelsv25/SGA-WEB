import type { EstadoBimestre, TipoPeriodo } from "./types";

export function formatoFecha(iso: string | null | undefined): string {
  if (!iso) return "—";
  const [anio, mes, dia] = iso.slice(0, 10).split("-");
  if (!anio || !mes || !dia) return iso;
  return `${dia}/${mes}/${anio}`;
}

function isoDePartes(anio: number, mes: number, dia: number): string {
  return `${anio}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

export function fechaDeIso(iso: string | null | undefined): Date | undefined {
  if (!iso) return undefined;
  const [anio, mes, dia] = iso.slice(0, 10).split("-").map(Number);
  if (!anio || !mes || !dia) return undefined;
  return new Date(anio, mes - 1, dia);
}

export function isoDeFecha(fecha: Date | undefined): string {
  if (!fecha) return "";
  return isoDePartes(fecha.getFullYear(), fecha.getMonth() + 1, fecha.getDate());
}

export function cantidadPeriodos(tipo: TipoPeriodo = "bimestre"): number {
  return tipo === "trimestre" ? 3 : 4;
}

export function fechasSugeridas(anio: number, tipo: TipoPeriodo = "bimestre") {
  return {
    fechaInicio: `${anio}-03-01`,
    fechaFin: `${anio}-12-19`,
    bimestres:
      tipo === "trimestre"
        ? [
            { numero: 1, fechaInicio: "", fechaFin: "" },
            { numero: 2, fechaInicio: "", fechaFin: "" },
            { numero: 3, fechaInicio: "", fechaFin: "" },
          ]
        : [
            { numero: 1, fechaInicio: `${anio}-03-01`, fechaFin: `${anio}-05-09` },
            { numero: 2, fechaInicio: `${anio}-05-10`, fechaFin: `${anio}-07-16` },
            { numero: 3, fechaInicio: `${anio}-08-02`, fechaFin: `${anio}-10-01` },
            { numero: 4, fechaInicio: `${anio}-10-04`, fechaFin: `${anio}-12-17` },
          ],
  };
}

/** Bimestre que se muestra al abrir una vista: el en curso; si no hay, el último cerrado. */
export function bimestrePorDefecto<T extends { estado: EstadoBimestre }>(
  bimestres: T[],
): T | undefined {
  return (
    bimestres.find((b) => b.estado === "en_curso") ??
    bimestres.findLast((b) => b.estado === "cerrado") ??
    bimestres[0]
  );
}
